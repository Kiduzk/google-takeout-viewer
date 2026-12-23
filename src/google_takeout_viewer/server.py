from functools import reduce
from operator import or_
from typing import Annotated, Literal, Union
from pathlib import Path
from fastapi import Depends, FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from peewee import fn
from google_takeout_viewer.parsers import YoutubeCommentDatabase, YoutubeHistoryDatabase, KeepNotesDatabase


app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"])


def paginate(query, page: int = 1, per_page: int = 50):
    """Helper function to paginate Peewee query results"""
    total_count = query.count()
    offset = (page - 1) * per_page
    entries = query.offset(offset).limit(per_page)

    return {
        "entries": list(entries),
        "pagination": {
            "page": page,
            "per_page": per_page,
            "total": total_count,
            "pages": (total_count + per_page - 1) // per_page,
        },
    }


History = YoutubeHistoryDatabase
Comments = YoutubeCommentDatabase
Notes = KeepNotesDatabase

# Activity from every Google product is saved in one table. Very old entries may not
# name their product, so those are sorted by their link and title alone.
_is_youtube = (
    History.products.contains("YouTube")
    | History.products.is_null()
    | (History.products == "[]")
)
_is_search = _is_youtube & (
    fn.COALESCE(History.titleUrl, "").contains("youtube.com/results")
    | History.title.startswith("Searched")
)
_is_watch = (
    _is_youtube
    & ~_is_search
    & (
        fn.COALESCE(History.titleUrl, "").contains("youtube.com/watch")
        | History.title.startswith("Watched")
    )
)

NoteBox = Literal["notes", "archived", "trash"]
NOTE_BOXES = {
    "notes": ~Notes.isTrashed & ~Notes.isArchived,
    "archived": ~Notes.isTrashed & Notes.isArchived,
    "trash": Notes.isTrashed,
}

SOURCES = {
    "youtube_history": History.select().where(_is_watch),
    "youtube_search": History.select().where(_is_search),
    "other_activity": History.select().where(~_is_watch & ~_is_search),
    "youtube_comments": Comments.select(),
    "google_keep": Notes.select(),
}
SEARCHED_FIELDS = {
    History: [History.title, History.description, History.channel],
    Comments: [Comments.text],
    Notes: [Notes.title, Notes.textContent, fn.checklist_text(Notes.listContent)],
}


def find(source: str, search: str = ""):
    """Everything in a source that matches the search"""
    query = SOURCES[source]
    if search:
        fields = SEARCHED_FIELDS[query.model]
        query = query.where(
            reduce(or_, [fn.COALESCE(field, "").contains(search) for field in fields])
        )
    return query


def month_of(field):
    """Times are saved with their UTC offset. Months follow this computer's time zone."""
    return fn.strftime("%Y-%m", field, "localtime")


class ListParams:
    """The options shared by every list"""

    def __init__(
        self,
        page: Annotated[int, Query(ge=1)] = 1,
        per_page: Annotated[int, Query(ge=1, le=200)] = 50,
        search: str = "",
        sort: str = "newest",
        month: Annotated[str, Query(pattern=r"^(\d{4}-\d{2})?$")] = "",
    ):
        self.page = page
        self.per_page = per_page
        self.search = search
        self.sort = sort
        self.month = month

    def ordered(self, field):
        return field.asc() if self.sort == "oldest" else field.desc()

    def run(self, source):
        query = find(source, self.search)
        time = query.model.time
        if self.month:
            query = query.where(month_of(time) == self.month)
        query = query.order_by(self.ordered(time), self.ordered(query.model.id))
        return paginate(query, self.page, self.per_page)


Params = Annotated[ListParams, Depends()]


def history_response(source: str, params: ListParams):
    result = params.run(source)
    return {
        "data": [
            {
                "id": entry.entryId,
                "title": entry.title,
                "time": entry.time,
                "description": entry.description,
                "titleUrl": entry.titleUrl,
                "details": entry.details,
                "products": entry.products,
                "channel": entry.channel,
            }
            for entry in result["entries"]
        ],
        "pagination": result["pagination"],
    }


@app.get("/youtube_history")
def read_youtube_history(params: Params):
    """Get YouTube watch history (videos watched, not searches)"""
    return history_response("youtube_history", params)


@app.get("/youtube_search")
def read_youtube_search(params: Params):
    """Get YouTube search history (searches performed)"""
    return history_response("youtube_search", params)


@app.get("/other_activity")
def read_other_activity(params: Params):
    """Get activity that is not a watched video or a YouTube search, such as from Chrome"""
    return history_response("other_activity", params)


@app.get("/youtube_comments")
def read_youtube_comments(params: Params):
    """Get YouTube comments with pagination"""
    result = params.run("youtube_comments")
    return {
        "data": [
            {
                "id": comment.entryId,
                "videoId": comment.videoId,
                "channelId": comment.channelId,
                "commentId": comment.commentId,
                "text": comment.text,
                "time": comment.time,
            }
            for comment in result["entries"]
        ],
        "pagination": result["pagination"],
    }


@app.get("/google_keep")
def read_keep(params: Params, box: NoteBox = "notes"):
    """Get Google Keep notes with pagination. Pinned notes come first."""
    query = (
        find("google_keep", params.search)
        .where(NOTE_BOXES[box])
        .order_by(
            Notes.isPinned.desc(),
            params.ordered(Notes.updatedTime),
            params.ordered(Notes.id),
        )
    )
    result = paginate(query, params.page, params.per_page)
    return {
        "data": [
            {
                "id": entry.entryId,
                "title": entry.title,
                "userEditedTimestampUsec": entry.updatedTime,
                "createdTimestampUsec": entry.createdTime,
                "listContent": entry.listContent,
                "textContent": entry.textContent,
                "textContentHtml": entry.textContentHtml,
                "color": entry.color,
                "annotations": entry.annotations,
                "isTrashed": entry.isTrashed,
                "isPinned": entry.isPinned,
                "isArchived": entry.isArchived,
            }
            for entry in result["entries"]
        ],
        "pagination": result["pagination"],
    }


@app.get("/summary")
def read_summary(search: str = ""):
    """How many matches each source has, by month, or by box for notes"""
    sources = {}
    for source in SOURCES:
        query = find(source, search)
        if query.model is Notes:
            sources[source] = {
                "total": query.where(NOTE_BOXES["notes"]).count(),
                "boxes": {
                    box: query.where(rule).count() for box, rule in NOTE_BOXES.items()
                },
            }
            continue
        month = month_of(query.model.time)
        rows = query.select(month, fn.COUNT()).group_by(month).order_by(month).tuples()
        months = dict(rows)
        sources[source] = {
            "total": sum(months.values()),
            "months": {name: count for name, count in months.items() if name},
        }

    return {
        "sources": sources,
        "has_data": any(model.select().exists() for model in (History, Comments, Notes)),
        "has_other_activity": find("other_activity").exists(),
    }


@app.get("/items/{item_id}")
def read_item(item_id: int, q: Union[str, None] = None):
    return {"item_id": item_id, "q": q}


# Serve built frontend 
frontend_build_dir = Path(__file__).parent / "frontend_build"
if frontend_build_dir.exists():
    app.mount("/", StaticFiles(directory=str(frontend_build_dir), html=True), name="frontend")
