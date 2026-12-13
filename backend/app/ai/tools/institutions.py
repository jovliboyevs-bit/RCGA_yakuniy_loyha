from typing import Optional

from langchain_core.tools import tool
from langgraph.prebuilt import ToolRuntime

from backend.app.ai.state import AgentContext
from backend.app.ai.tools.common import ToolResult, open_session, search, shorten
from backend.app.core.i18n import get_localized_text
from backend.app.models.institution import Institution


@tool(response_format="content_and_artifact")
def search_institutions(query: str, runtime: ToolRuntime[AgentContext], country: Optional[str] = None) -> ToolResult:
    """Search partner universities, research institutes and organisations.

    Args:
        query: keywords from the name or description. Empty: any institution.
        country: two-letter country code: UZ, KZ, KG, TJ, TM, AF, AZ, GE, PK, MN or CN.
    """
    lang = runtime.context.language
    filters = [Institution.country == country.strip().upper()] if country else []

    def describe(i: Institution):
        return ({"ref": f"institution:{i.id}", "type": "institution", "title": get_localized_text(i.name, lang),
                 "url": "institutions.html"},
                {"country": get_localized_text(i.country_name, lang) or i.country, "type": i.type,
                 "partner": i.is_partner, "website": i.website,
                 "description": shorten(get_localized_text(i.description, lang))})

    with open_session() as db:
        return search(db, Institution, "name", ["country_name", "description", "type"], query,
                      order_by=Institution.id, limit=12, filters=filters, describe=describe)
