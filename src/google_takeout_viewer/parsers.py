import json
import os
from pathlib import Path
from fastapi.middleware.cors import CORSMiddleware
from google_takeout_parser.path_dispatch import TakeoutParser
from google_takeout_parser.models import Activity, CSVYoutubeComment, Keep
from peewee import *

# Store database in user's home directory
db_path = Path.home() / ".google-takeout-viewer" / "parsed_takeout_data.db"
db_path.parent.mkdir(parents=True, exist_ok=True)
db = SqliteDatabase(str(db_path))
SQL_UPDATE_BATCH_SIZE = 900


class YoutubeCommentDatabase(Model):
    entryId = CharField()
    videoId = CharField()
    channelId = CharField()
    commentId = CharField()
    text = CharField()

    time = DateTimeField()

    class Meta:
        database = db


class YoutubeHistoryDatabase(Model):
    entryId = IntegerField()
    title = CharField()
    description = CharField(null=True)
    titleUrl = CharField(null=True)
    details = CharField(null=True)
    products = CharField(null=True)
    channel = CharField(null=True)

    time = DateTimeField()

    class Meta:
        database = db


class KeepNotesDatabase(Model):
    entryId = IntegerField()
    title = CharField()
    updatedTime = DateTimeField()
    createdTime = DateTimeField()
    listContent = CharField(null=True)
    textContent = CharField(null=True)
    textContentHtml = CharField(null=True)
    color = CharField()
    annotations = CharField()
    isTrashed = BooleanField()
    isPinned = BooleanField()
    isArchived = BooleanField()

    class Meta:
        database = db


db.create_tables([YoutubeCommentDatabase, YoutubeHistoryDatabase, KeepNotesDatabase])

# Databases created by older versions have no channel column
_history_table = YoutubeHistoryDatabase._meta.table_name
if "channel" not in {column.name for column in db.get_columns(_history_table)}:
    db.execute_sql(f'ALTER TABLE "{_history_table}" ADD COLUMN "channel" VARCHAR(255)')


@db.func("checklist_text")
def checklist_text(list_content):
    """The words on a Keep checklist, so SQL can search them without the JSON around them"""
    if not list_content:
        return ""
    return "\n".join(item["text"] or "" for item in json.loads(list_content))


def channel_name(entry: Activity):
    """The channel is the subtitle that links to a channel page, if there is one"""
    for subtitle in entry.subtitles:
        url = subtitle.url or ""
        if "youtube.com/" in url and any(
            part in url for part in ("/channel/", "/@", "/user/", "/c/")
        ):
            return subtitle.name.strip()
    return None


def remove_exact_copies(model, *fields):
    """
    Exports often overlap, and parsing both saves the shared entries twice.
    Keeps the newest copy, since it can have details that older versions did not save.
    """
    newest = model.select(fn.MAX(model.id)).group_by(*fields)
    model.delete().where(model.id.not_in(newest)).execute()


def parse_youtube_comments(path):
    """
    Parses through the youtube comments and adds them to an sqlite db

    :param path: the path of the takeout
    """

    tp = TakeoutParser(path)
    tp.dispatch_map()

    comments = tp.parse(cache=True, filter_type=CSVYoutubeComment)

    comments_data = []
    id = 0
    for i, comment in enumerate(comments):  # type: ignore
        # NOTE: I am just ignoring mentions in comments. If needed they could be added back in the future
        #       the commnets that have mentions have two entries instead of one

        if isinstance(comment, Exception):
            continue

        comment: CSVYoutubeComment
        text = json.loads("[" + comment.contentJSON + "]")[-1]["text"]
        comments_data.append(
            {
                "entryId": id,
                "videoId": comment.videoId,
                "channelId": comment.channelId,
                "commentId": comment.commentId,
                "text": text,
                "time": comment.dt,
            }
        )
        id += 1

        # We chunk the updates since sqlite has limit for batch updates
        if i % SQL_UPDATE_BATCH_SIZE == 0:
            YoutubeCommentDatabase.insert_many(comments_data).execute()
            comments_data = []

    YoutubeCommentDatabase.insert_many(comments_data).execute()
    remove_exact_copies(
        YoutubeCommentDatabase,
        YoutubeCommentDatabase.commentId,
        YoutubeCommentDatabase.videoId,
        YoutubeCommentDatabase.text,
        YoutubeCommentDatabase.time,
    )


def parse_youtube_history(path):
    """
    Parses through the youtube history, adds them to sqlite db and and returns a parsed list of dictionaries

    :param path: the path of the takeout
    """

    tp = TakeoutParser(path)
    tp.dispatch_map()

    cached = tp.parse(cache=True, filter_type=Activity)
    history_data = []
    id = 0

    for i, entry in enumerate(cached):  # type: ignore
        if isinstance(entry, Exception):
            continue
            
        entry: Activity

        # Skip adds, can be dded later if needed
        if "From Google Ads" in entry.details:
            continue

        history_data.append(
            {
                "entryId": id,
                "title": entry.title,
                "description": entry.description,
                "titleUrl": entry.titleUrl,
                "details": entry.details,
                "products": entry.products,
                "channel": channel_name(entry),
                "time": entry.time,
            }
        )
        id += 1

        if i % SQL_UPDATE_BATCH_SIZE == 0:
            YoutubeHistoryDatabase.insert_many(history_data).execute()
            history_data = []

    YoutubeHistoryDatabase.insert_many(history_data).execute()
    remove_exact_copies(
        YoutubeHistoryDatabase,
        YoutubeHistoryDatabase.title,
        YoutubeHistoryDatabase.titleUrl,
        YoutubeHistoryDatabase.products,
        YoutubeHistoryDatabase.time,
    )


def parse_keep(path):
    """
    Parses through the keep notes and returns a parsed list of dictionaries

    :param path: the path of the takeout
    """

    tp = TakeoutParser(path)
    tp.dispatch_map()

    # NOTE: if i try to get caching i get an error regaruding subscripted genrics.
    #        Might be worth looking in the future if reading keep files gets slower
    results = tp.parse(cache=False, filter_type=Keep)
    keep_data = []
    id = 0
    for i, entry in enumerate(results):  # type: ignore
        if isinstance(entry, Exception):
            continue

        entry: Keep
        # Convert listContent to JSON serializable format
        list_content_json = None
        if entry.listContent:
            try:
                list_content_json = json.dumps([
                    {
                        "text": item.text,
                        "textHtml": item.textHtml,
                        "checked": item.isChecked
                    }
                    for item in entry.listContent
                ])
            except Exception as e:
                print(f"Error serializing listContent: {e}")
                list_content_json = None

        keep_data.append(
            {
                "entryId": id,
                "title": entry.title,
                "updatedTime": entry.updated_dt,
                "createdTime": entry.created_dt,
                "listContent": list_content_json,
                "textContent": entry.textContent,
                "textContentHtml": entry.textContentHtml,
                "color": entry.color,
                "annotations": entry.annotations,
                "isTrashed": entry.isTrashed,
                "isPinned": entry.isPinned,
                "isArchived": entry.isArchived,
            }
        )
        id += 1

        if i % SQL_UPDATE_BATCH_SIZE == 0:
            KeepNotesDatabase.insert_many(keep_data).execute()
            keep_data = []

    KeepNotesDatabase.insert_many(keep_data).execute()
    remove_exact_copies(
        KeepNotesDatabase,
        KeepNotesDatabase.title,
        KeepNotesDatabase.createdTime,
        KeepNotesDatabase.updatedTime,
        KeepNotesDatabase.textContent,
        KeepNotesDatabase.listContent,
    )
