"""Read-only searches the agents can use. Each returns only what is public on the site."""
from backend.app.ai.tools.events import list_events
from backend.app.ai.tools.indicators import search_indicators
from backend.app.ai.tools.institutions import search_institutions
from backend.app.ai.tools.library import search_library
from backend.app.ai.tools.news import search_news
from backend.app.ai.tools.publications import search_publications
from backend.app.ai.tools.statistics import count_portal_content

__all__ = [
    "count_portal_content", "list_events", "search_indicators", "search_institutions",
    "search_library", "search_news", "search_publications",
]
