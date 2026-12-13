"""The agents. To add one, write its Specialist and register it here: the router learns about it from `handles`."""
from backend.app.ai.agents.agronomist import AGRONOMIST
from backend.app.ai.agents.portal_guide import PORTAL_GUIDE

SPECIALISTS = {s.name: s for s in (AGRONOMIST, PORTAL_GUIDE)}
DEFAULT_SPECIALIST = PORTAL_GUIDE.name  # has every tool, so it can handle an unclear question
