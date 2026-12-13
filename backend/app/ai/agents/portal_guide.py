from backend.app.ai import tools
from backend.app.ai.agents.specialist import Specialist
from backend.app.ai.prompts.portal_guide import PORTAL_GUIDE_PROMPT

PORTAL_GUIDE = Specialist(
    name="portal_guide",
    handles="saytdagi ma'lumot: tadbirlar, yangiliklar, qanday nashr va materiallar borligi, xizmatlar, "
            "startaplar, muassasalar, statistik indikatorlar, saytdan foydalanish",
    prompt=PORTAL_GUIDE_PROMPT,
    tools=tuple(getattr(tools, name) for name in tools.__all__),
)
