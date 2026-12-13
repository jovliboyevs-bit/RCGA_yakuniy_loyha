from typing import Literal, Optional

from langchain_core.tools import tool
from langgraph.prebuilt import ToolRuntime

from backend.app.ai.state import AgentContext
from backend.app.ai.tools.common import ToolResult, all_text, open_session, search, shorten
from backend.app.core import catalog
from backend.app.core.i18n import get_localized_text
from backend.app.models.resource import Resource

SectionSlug = Literal[tuple(s["slug"] for s in catalog.SECTIONS)]
ThemeSlug = Literal[tuple(catalog.THEME_SLUGS)]
_THEMES = {t["slug"]: t for t in catalog.THEMES}


@tool(response_format="content_and_artifact")
def search_library(query: str, runtime: ToolRuntime[AgentContext], section: Optional[SectionSlug] = None,
                   theme: Optional[ThemeSlug] = None) -> ToolResult:
    """Search the Regional Knowledge Repository: guidelines, good practices, national strategies,
    training courses, advisory and laboratory services, student start-ups, policy and finance.

    Args:
        query: keywords separated by spaces, best in several languages (Uzbek, Russian, English).
            Empty: the newest materials.
        section: only this section of the repository.
        theme: only this thematic area.
    """
    lang = runtime.context.language
    filters = [Resource.status == "published"]
    if section:
        filters.append(Resource.section == section)
    if theme:
        filters.append(Resource.theme == theme)

    def describe(r: Resource):
        source = {"ref": f"resource:{r.id}", "type": "resource", "title": get_localized_text(r.title, lang),
                  "url": "library.html", "year": r.year}
        return source, {
            "section": get_localized_text((catalog.SECTION_BY_SLUG.get(r.section) or {}).get("label"), lang),
            "theme": get_localized_text((_THEMES.get(r.theme) or {}).get("label"), lang),
            "year": r.year, "country": r.country, "link": r.external_url,
            "institution": get_localized_text(r.institution.name, lang) if r.institution else None,
            "summary": shorten(get_localized_text(r.summary, lang)),
            "details": {k: shorten(get_localized_text(v, lang) if isinstance(v, dict) else all_text(v), 300)
                        for k, v in (r.data or {}).items() if v},
        }

    with open_session() as db:
        return search(db, Resource, "title", ["summary", "keywords", "data"], query,
                      order_by=Resource.published_at.desc(), limit=5, filters=filters, describe=describe)
