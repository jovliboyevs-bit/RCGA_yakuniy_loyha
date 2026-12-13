from typing import Literal, Optional

from langchain_core.tools import tool
from langgraph.prebuilt import ToolRuntime

from backend.app.ai.state import AgentContext
from backend.app.ai.tools.common import ToolResult, open_session, search
from backend.app.core import catalog
from backend.app.core.i18n import get_localized_text
from backend.app.models.resource import Indicator, IndicatorValue

IndicatorTheme = Literal[tuple(t["slug"] for t in catalog.THEMES if t["has_indicators"])]
_THEMES = {t["slug"]: t for t in catalog.THEMES}


@tool(response_format="content_and_artifact")
def search_indicators(query: str, runtime: ToolRuntime[AgentContext], theme: Optional[IndicatorTheme] = None) -> ToolResult:
    """Search agricultural statistics: indicator definitions and the values reported by institutions.
    An indicator without "values" has no published data yet.

    Args:
        query: keywords from the indicator name, best in several languages, or its code (e.g. "PEST-01").
            Leave it empty to list every indicator of a theme.
        theme: only this thematic area.
    """
    lang = runtime.context.language
    filters = [Indicator.is_active.is_(True)]
    if theme:
        filters.append(Indicator.theme == theme)

    with open_session() as db:
        def describe(i: Indicator):
            values = (db.query(IndicatorValue)
                      .filter(IndicatorValue.indicator_id == i.id, IndicatorValue.status == "published",
                              IndicatorValue.value.isnot(None))
                      .order_by(IndicatorValue.year.desc(), IndicatorValue.period.desc()).limit(5).all())
            theme_name = get_localized_text((_THEMES.get(i.theme) or {}).get("label"), lang)
            # The page shows a whole theme, so that is what the link is called.
            source = {"ref": f"indicator:{i.id}", "type": "indicator", "title": theme_name, "url": f"theme.html?t={i.theme}"}
            return source, {
                "title": get_localized_text(i.name, lang), "code": i.code, "unit": i.unit, "theme": theme_name,
                "values": [{"year": v.year, "period": v.period, "value": v.value,
                            "institution": get_localized_text(v.institution.name, lang) if v.institution else None}
                           for v in values],
            }

        return search(db, Indicator, "name", ["code", "description"], query,
                      order_by=Indicator.sort_order, limit=25, filters=filters, describe=describe)
