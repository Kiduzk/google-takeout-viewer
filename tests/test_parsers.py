from datetime import datetime, timezone
from types import SimpleNamespace

import pytest

from google_takeout_viewer import parsers

NOW = datetime(2024, 12, 5, 7, 43, 55, tzinfo=timezone.utc)
ERRORS = [KeyError("GMT+00:30"), ValueError("bad date"), AssertionError("bad cell")]


def activity(title, details=()):
    return SimpleNamespace(
        title=title,
        description=None,
        titleUrl=None,
        details=list(details),
        products=["YouTube"],
        subtitles=[],
        time=NOW,
    )


def comment(text):
    return SimpleNamespace(
        videoId="v",
        channelId="c",
        commentId="id",
        contentJSON='{"text": "%s"}' % text,
        dt=NOW,
    )


def note(title):
    return SimpleNamespace(
        title=title,
        updated_dt=NOW,
        created_dt=NOW,
        listContent=None,
        textContent="text",
        textContentHtml=None,
        color="DEFAULT",
        annotations=[],
        isTrashed=False,
        isPinned=False,
        isArchived=False,
    )


CASES = [
    pytest.param(
        parsers.parse_youtube_history,
        parsers.YoutubeHistoryDatabase,
        "title",
        activity,
        id="history",
    ),
    pytest.param(
        parsers.parse_youtube_comments,
        parsers.YoutubeCommentDatabase,
        "text",
        comment,
        id="comments",
    ),
    pytest.param(
        parsers.parse_keep, parsers.KeepNotesDatabase, "title", note, id="keep"
    ),
]


@pytest.fixture
def run(monkeypatch, tmp_path):
    """Run a parse function over fake library results and return the saved values."""

    def _run(parse, model, field, results):
        model.delete().execute()
        monkeypatch.setattr(
            parsers.TakeoutParser, "parse", lambda self, **kwargs: iter(results)
        )
        parse(str(tmp_path))
        return [getattr(row, field) for row in model.select()]

    return _run


@pytest.mark.parametrize("parse, model, field, make", CASES)
def test_errors_are_skipped_and_good_entries_kept(run, parse, model, field, make):
    results = [make("first"), *ERRORS, make("last")]
    assert run(parse, model, field, results) == ["first", "last"]


@pytest.mark.parametrize("parse, model, field, make", CASES)
def test_only_errors_does_not_crash(run, parse, model, field, make):
    assert run(parse, model, field, ERRORS) == []


@pytest.mark.parametrize("parse, model, field, make", CASES)
def test_single_entry(run, parse, model, field, make):
    # The first entry is saved on its own, leaving nothing for the final insert
    assert run(parse, model, field, [make("only")]) == ["only"]


def test_ads_are_still_skipped(run):
    results = [activity("ad", ["From Google Ads"]), activity("video")]
    saved = run(
        parsers.parse_youtube_history, parsers.YoutubeHistoryDatabase, "title", results
    )
    assert saved == ["video"]


def test_channel_is_read_from_the_channel_link(run):
    video = activity("video")
    video.subtitles = [
        SimpleNamespace(name="Watched at 7:43 AM", url=None),
        SimpleNamespace(name="Slow Rails", url="https://www.youtube.com/channel/abc"),
    ]
    saved = run(
        parsers.parse_youtube_history,
        parsers.YoutubeHistoryDatabase,
        "channel",
        [video, activity("removed video")],
    )
    assert saved == ["Slow Rails", None]


@pytest.mark.parametrize("parse, model, field, make", CASES)
def test_overlapping_exports_are_saved_once(run, parse, model, field, make):
    results = [make("first"), make("second"), make("first")]
    assert sorted(run(parse, model, field, results)) == ["first", "second"]
