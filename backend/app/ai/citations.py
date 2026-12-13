"""Turns the [[event:3]] marks the agents leave in an answer into the list of sources shown under it."""
import re
from typing import List, Sequence, Tuple

from backend.app.ai.config import MAX_SOURCES
from backend.app.ai.state import Source
from backend.app.ai.tools.common import normalize

_REF = r"(?:publication|resource|news|event|institution|indicator):\d+"
_MARK = rf"\[{{1,2}}\s*{_REF}(?:\s*[,;]\s*{_REF})*\s*\]{{1,2}}"
_LINK = re.compile(r"\[([^\[\]]+)\]\((?:https?://)?([^()\s]+)\)")
_MARKS = re.compile(rf"[ \t]*{_MARK}(?:[ \t]*[,;]?[ \t]*{_MARK})*", re.IGNORECASE)


def _plain_link(match: "re.Match[str]") -> str:
    """The chat does not render Markdown links: keep the label and the address as text."""
    label, address = match.group(1), match.group(2).rstrip("/")
    same = label.lower().removeprefix("https://").removeprefix("http://").rstrip("/") == address.lower()
    return address if same else f"{label} ({address})"


def cite(text: str, found: Sequence[Source]) -> Tuple[str, List[Source]]:
    """Return the answer without marks, and the sources it relies on in the order they are mentioned.

    Only items the tools really returned count, so an invented reference never becomes a link.
    """
    by_ref = {s["ref"]: s for s in found}
    cited = [ref.lower() for mark in _MARKS.findall(text) for ref in re.findall(_REF, mark, re.IGNORECASE)]
    clean = _LINK.sub(_plain_link, re.sub(r"[ \t]*\(\s*\)", "", _MARKS.sub("", text))).strip()
    # Some models quote a title but forget the mark.
    plain = normalize(clean)
    cited += [ref for ref, s in by_ref.items() if s["title"] and normalize(s["title"]) in plain]
    used = {(s["title"], s["url"]): s for s in (by_ref[ref] for ref in dict.fromkeys(cited) if ref in by_ref)}
    return clean, list(used.values())[:MAX_SOURCES]
