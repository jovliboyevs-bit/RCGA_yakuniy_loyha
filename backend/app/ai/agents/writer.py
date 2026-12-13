"""Puts the final answer together: joins the specialists' parts and attaches the sources.

No model call here on purpose: each specialist has already answered its own part, so joining them
keeps every fact as it was written and saves the visitor several seconds.
"""
from typing import Any, Dict

from backend.app.ai.citations import cite
from backend.app.ai.state import AgentState


def writer(state: AgentState) -> Dict[str, Any]:
    drafts = sorted(state["drafts"], key=lambda d: state["agents"].index(d["agent"]))
    answer, sources = cite("\n\n".join(d["text"].strip() for d in drafts), state.get("found", []))
    return {"answer": answer, "sources": sources}
