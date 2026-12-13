from langchain_core.tools import tool
from langgraph.prebuilt import ToolRuntime

from backend.app.ai.state import AgentContext
from backend.app.ai.tools.common import ToolResult, open_session, search, shorten
from backend.app.core.i18n import get_localized_text
from backend.app.models.publication import Publication


@tool(response_format="content_and_artifact")
def search_publications(query: str, runtime: ToolRuntime[AgentContext]) -> ToolResult:
    """Search scientific publications on the portal by topic, author or DOI.

    Args:
        query: keywords separated by spaces, best in several languages (Uzbek, Russian, English),
            e.g. "sho'rlanish засоление salinity". Empty: the newest publications.
    """
    lang = runtime.context.language

    def describe(p: Publication):
        source = {"ref": f"publication:{p.id}", "type": "publication", "title": get_localized_text(p.title, lang),
                  "url": f"publication-detail.html?id={p.id}", "doi": p.doi, "year": p.published_year, "authors": p.authors}
        return source, {"authors": p.authors, "year": p.published_year, "category": p.category, "doi": p.doi,
                        "abstract": shorten(get_localized_text(p.abstract, lang))}

    with open_session() as db:
        return search(db, Publication, "title", ["abstract", "authors", "category", "doi"], query,
                      order_by=Publication.created_at.desc(), limit=5, describe=describe)
