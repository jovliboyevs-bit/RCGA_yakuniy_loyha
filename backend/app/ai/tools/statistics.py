import json

from langchain_core.tools import tool

from backend.app.ai.tools.common import open_session
from backend.app.models.event import Event
from backend.app.models.institution import Institution
from backend.app.models.news import News
from backend.app.models.publication import Publication
from backend.app.models.resource import Indicator, IndicatorValue, Resource


@tool
def count_portal_content() -> str:
    """Count what is on the portal right now: publications, library materials, news, events, institutions, indicators."""
    with open_session() as db:
        return json.dumps({
            "publications": db.query(Publication).count(),
            "library_materials": db.query(Resource).filter(Resource.status == "published").count(),
            "news": db.query(News).count(),
            "events": db.query(Event).count(),
            "institutions": db.query(Institution).count(),
            "indicators": db.query(Indicator).filter(Indicator.is_active.is_(True)).count(),
            "published_indicator_values": db.query(IndicatorValue).filter(IndicatorValue.status == "published").count(),
        })
