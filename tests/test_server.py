import json
from datetime import datetime, timezone

import pytest
from fastapi.testclient import TestClient

from google_takeout_viewer.parsers import (
    KeepNotesDatabase,
    YoutubeCommentDatabase,
    YoutubeHistoryDatabase,
)
from google_takeout_viewer.server import app

client = TestClient(app)
WATCH = "https://www.youtube.com/watch?v=a"
NOON = datetime(2024, 5, 15, 12, tzinfo=timezone.utc)


@pytest.fixture(autouse=True)
def empty_database():
    for model in (YoutubeHistoryDatabase, YoutubeCommentDatabase, KeepNotesDatabase):
        model.delete().execute()


def history(title, url=WATCH, products="['YouTube']", time=NOON, channel=None):
    YoutubeHistoryDatabase.create(
        entryId=0, title=title, titleUrl=url, products=products, time=time, channel=channel
    )


def note(title, updated=NOON, items=None, **fields):
    flags = {"isTrashed": False, "isPinned": False, "isArchived": False}
    KeepNotesDatabase.create(
        entryId=0,
        title=title,
        createdTime=NOON,
        updatedTime=updated,
        listContent=json.dumps([{"text": i, "checked": False} for i in items or []]),
        color="DEFAULT",
        annotations="[]",
        **{**flags, **fields},
    )


def titles(path, **params):
    response = client.get(path, params=params)
    assert response.status_code == 200, response.text
    return [row["title"] for row in response.json()["data"]]


def test_history_is_split_by_kind():
    history("Watched A")
    history("Watched a removed video", url=None)
    history("Watched no product", products="[]")
    history("Searched for B", url="https://www.youtube.com/results?search_query=B")
    history("Visited a video page", products="['Chrome']")
    history("Searched for C", url="https://www.google.com/search?q=C", products="['Search']")
    history("Visited a search result", url="https://example.com", products="['Search']")
    history("Searched for a cafe", url="https://www.google.com/maps", products="['Maps']")
    history("Subscribed to D", url="https://www.youtube.com/channel/D")
    assert set(titles("/youtube_history")) == {
        "Watched A",
        "Watched a removed video",
        "Watched no product",
    }
    searches = client.get("/youtube_search").json()["data"]
    assert {(row["title"], row["engine"]) for row in searches} == {
        ("Searched for B", "YouTube"),
        ("Searched for C", "Google"),
    }
    assert set(titles("/other_activity")) == {
        "Visited a video page",
        "Visited a search result",
        "Searched for a cafe",
        "Subscribed to D",
    }


def test_search_finds_channels():
    history("Watched A", channel="Slow Rails")
    history("Watched B")
    assert titles("/youtube_history", search="rails") == ["Watched A"]


def test_month_filter_matches_the_summary():
    history("Watched May")
    history("Watched June", time=datetime(2024, 6, 15, 12, tzinfo=timezone.utc))
    summary = client.get("/summary").json()["sources"]["youtube_history"]
    assert summary == {"total": 2, "months": {"2024-05": 1, "2024-06": 1}}
    assert titles("/youtube_history", month="2024-05") == ["Watched May"]


def test_checklists_are_searched_without_their_json():
    note("Shopping", items=["Berbere", "Café filters"])
    assert titles("/google_keep", search="berbere") == ["Shopping"]
    assert titles("/google_keep", search="Café") == ["Shopping"]
    assert titles("/google_keep", search="checked") == []


def test_notes_are_split_into_boxes_with_pinned_first():
    note("newest", updated=datetime(2024, 6, 1, tzinfo=timezone.utc))
    note("pinned", isPinned=True)
    note("archived", isArchived=True)
    note("trashed", isTrashed=True, isArchived=True)
    assert titles("/google_keep") == ["pinned", "newest"]
    assert titles("/google_keep", box="archived") == ["archived"]
    assert titles("/google_keep", box="trash") == ["trashed"]
    summary = client.get("/summary").json()["sources"]["google_keep"]
    assert summary["total"] == 2
    assert summary["boxes"] == {"notes": 2, "archived": 1, "trash": 1}


def test_summary_tells_no_data_from_no_matches():
    assert client.get("/summary").json()["has_data"] is False
    history("Watched A")
    summary = client.get("/summary", params={"search": "zzz"}).json()
    assert summary["has_data"] is True
    assert summary["sources"]["youtube_history"]["total"] == 0


def everything(**params):
    response = client.get("/everything", params=params)
    assert response.status_code == 200, response.text
    return [
        (row["source"], row.get("title") or row.get("text"))
        for row in response.json()["data"]
    ]


@pytest.fixture
def one_of_each():
    def at(day):
        return datetime(2024, 5, day, 12, tzinfo=timezone.utc)

    history("Watched train", time=at(1))
    history("Searched for train", url="https://www.youtube.com/results?q=t", time=at(2))
    YoutubeCommentDatabase.create(
        entryId=0, videoId="v", channelId="c", commentId="i", text="Nice train", time=at(3)
    )
    # Placed by the day it was created, which is the date the UI shows
    note("Train trip", updated=datetime(2024, 7, 1, tzinfo=timezone.utc))
    note("Old train", isTrashed=True)
    history("Visited trains", url="https://example.com", products="['Chrome']", time=at(20))


ALL = [
    ("other_activity", "Visited trains"),
    ("google_keep", "Train trip"),
    ("youtube_comments", "Nice train"),
    ("youtube_search", "Searched for train"),
    ("youtube_history", "Watched train"),
]


def test_everything_is_mixed_by_time(one_of_each):
    assert everything() == ALL
    assert everything(sort="oldest") == ALL[::-1]
    assert everything(search="trip") == [("google_keep", "Train trip")]


def test_everything_has_pages_and_months(one_of_each):
    pages = [everything(per_page=2, page=page) for page in (1, 2, 3)]
    assert sum(pages, []) == ALL
    assert everything(month="2024-05") == ALL
    assert everything(month="2024-07") == []
    summary = client.get("/summary").json()["sources"]["everything"]
    assert summary == {"total": 5, "months": {"2024-05": 5}}
