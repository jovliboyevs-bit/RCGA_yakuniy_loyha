from datetime import datetime, time
from typing import Literal

from langchain_core.tools import tool
from langgraph.prebuilt import ToolRuntime

from backend.app.ai.state import AgentContext
from backend.app.ai.tools.common import ToolResult, open_session, search, shorten
from backend.app.core.i18n import get_localized_text
from backend.app.models.event import Event


@tool(response_format="content_and_artifact")
def list_events(runtime: ToolRuntime[AgentContext], when: Literal["upcoming", "past", "all"] = "upcoming",
                query: str = "") -> ToolResult:
    """List events on the portal: forums, seminars, webinars and training courses.

    Args:
        when: "upcoming" (nearest first), "past" (latest first) or "all".
        query: optional keywords separated by spaces, e.g. a topic or a city. Leave empty to see every event.
    """
    lang = runtime.context.language
    # By date, not by the stored status: nobody updates the status when the day passes.
    today = datetime.combine(datetime.utcnow().date(), time.min)
    filters = {"upcoming": [Event.event_date >= today], "past": [Event.event_date < today], "all": []}[when]
    order = Event.event_date.asc() if when == "upcoming" else Event.event_date.desc()

    def describe(e: Event):
        return ({"ref": f"event:{e.id}", "type": "event", "title": get_localized_text(e.title, lang), "url": "events.html"},
                {"date": e.event_date.strftime("%Y-%m-%d %H:%M"), "is_past": e.event_date < today, "location": e.location,
                 "category": e.category, "organizer": e.organizer,
                 "description": shorten(get_localized_text(e.description, lang))})

    with open_session() as db:
        return search(db, Event, "title", ["description", "location", "category", "organizer"], query,
                      order_by=order, limit=8, filters=filters, describe=describe,
                      # There are few events, and models retell "no match" as "there are no events".
                      others_if_none=True)
