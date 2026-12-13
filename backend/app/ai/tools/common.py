"""Shared keyword search for the agent's tools. Tools only read data that is public on the site."""
import json
import re
from typing import Any, Callable, Dict, List, Sequence, Tuple

from sqlalchemy import String, cast, or_
from sqlalchemy.orm import Session

from backend.app.ai.state import Source
from backend.app.db import database
from backend.app.models import user  # noqa: F401  Resource and Institution refer to User by name

CANDIDATES = 200       # rows ranked in Python after the database filter
MAX_KEYWORDS = 12
TEXT_LIMIT = 700       # characters of a description given to the model
_APOSTROPHES = str.maketrans({c: "'" for c in "ʻʼ‘’`´"})

ToolResult = Tuple[str, List[Source]]


def open_session() -> Session:
    # One session per tool call: LangGraph runs tools in parallel threads and a session is not thread-safe.
    return database.SessionLocal()


def normalize(text: Any) -> str:
    """Lower case, with the many ways to type o' and g' made equal."""
    return str(text or "").translate(_APOSTROPHES).lower()


def keywords(query: str) -> List[str]:
    words = list(dict.fromkeys(re.findall(r"[\w'-]+", normalize(query))))
    return ([w for w in words if len(w) > 2] or words)[:MAX_KEYWORDS]


def all_text(value: Any) -> str:
    """Text of a column; every language of a translated one."""
    if isinstance(value, dict):
        return " ".join(all_text(v) for v in value.values())
    if isinstance(value, (list, tuple)):
        return " ".join(all_text(v) for v in value)
    return str(value or "")


def _contains(column: Any, word: str, sqlite: bool) -> Any:
    """Rough filter; _rows() checks the matches again. An apostrophe in the word matches any kind of apostrophe."""
    variants = [word]
    if sqlite and not word.isascii():
        # SQLite keeps JSON as ASCII ("\\u0441...") and only lowers ASCII letters.
        variants = [v for w in (word, word.capitalize()) for v in (w, json.dumps(w)[1:-1])]
    any_apostrophe = "%" if sqlite else "_"
    patterns = [re.sub(r"([/%_])", r"/\1", v).replace("'", any_apostrophe) for v in variants]
    return or_(*[cast(column, String).ilike(f"%{p}%", escape="/") for p in patterns])


def _rows(db: Session, model: Any, title: str, others: Sequence[str], query: str,
          order_by: Any, limit: int, filters: Sequence[Any]) -> List[Any]:
    rows = db.query(model).filter(*filters).order_by(order_by)
    words = keywords(query)
    if not words:
        return rows.limit(limit).all()
    sqlite = db.get_bind().dialect.name == "sqlite"
    columns = [getattr(model, name) for name in (title, *others)]
    rows = rows.filter(or_(*[_contains(c, w, sqlite) for c in columns for w in words])).limit(CANDIDATES).all()

    def score(row: Any) -> int:
        head = normalize(all_text(getattr(row, title)))
        body = normalize(" ".join(all_text(getattr(row, name)) for name in others))
        return sum(3 * (w in head) + (w in body) for w in words)

    ranked = sorted(((score(r), r) for r in rows), key=lambda pair: -pair[0])  # stable: keeps order_by for ties
    return [r for points, r in ranked if points][:limit]


def shorten(text: Any, limit: int = TEXT_LIMIT) -> str:
    text = " ".join(str(text or "").split())
    return text if len(text) <= limit else text[:limit].rsplit(" ", 1)[0] + "…"


def search(db: Session, model: Any, title: str, others: Sequence[str], query: str, *, order_by: Any, limit: int,
           describe: Callable[[Any], Tuple[Source, Dict[str, Any]]], filters: Sequence[Any] = (),
           others_if_none: bool = False) -> ToolResult:
    """Rows mentioning any keyword, best match first; without a query, the first rows by `order_by`.

    Returns JSON for the model and the same items as sources for the page. `others_if_none`: show the first
    rows when no keyword matches.
    """
    rows = _rows(db, model, title, others, query, order_by, limit + 1, filters)
    note = ""
    if not rows and others_if_none:
        rows = _rows(db, model, title, others, "", order_by, limit + 1, filters)
        note = "Nothing matches the keywords. These are the other items; say so if you mention them."
    answer: Dict[str, Any] = {"shown": min(len(rows), limit), "more_exist": len(rows) > limit}
    if rows and note:
        answer["note"] = note
    if not rows and db.query(model.id).filter(*filters).first() is None:
        answer["note"] = "Nothing is published here yet. Searching again with other keywords will not help."
    items, sources = [], []
    for row in rows[:limit]:
        source, details = describe(row)
        sources.append(source)
        facts = {"ref": source["ref"], "title": source["title"], **details}
        items.append({k: v for k, v in facts.items() if v not in (None, "", [], {})})
    return json.dumps({**answer, "results": items}, ensure_ascii=False, default=str), sources
