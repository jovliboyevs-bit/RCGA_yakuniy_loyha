from langchain_core.tools import tool
from langgraph.prebuilt import ToolRuntime

from backend.app.ai.state import AgentContext
from backend.app.ai.tools.common import ToolResult, open_session, search, shorten
from backend.app.core.i18n import get_localized_text
from backend.app.models.news import News


@tool(response_format="content_and_artifact")
def search_news(query: str, runtime: ToolRuntime[AgentContext]) -> ToolResult:
    """Search news on the portal.

    Args:
        query: keywords separated by spaces, best in several languages (Uzbek, Russian, English).
            Empty: the latest news.
    """
    lang = runtime.context.language

    def describe(n: News):
        title = get_localized_text(n.title, lang)
        return ({"ref": f"news:{n.id}", "type": "news", "title": title, "url": "news.html"},
                {"date": n.published_at.date() if n.published_at else None, "category": n.category,
                 "text": shorten(get_localized_text(n.content, lang) or get_localized_text(n.excerpt, lang))})

    with open_session() as db:
        return search(db, News, "title", ["excerpt", "content", "category"], query,
                      order_by=News.published_at.desc(), limit=5, describe=describe)
