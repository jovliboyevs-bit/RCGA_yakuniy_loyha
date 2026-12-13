from backend.app.ai.agents.specialist import Specialist
from backend.app.ai.prompts.agronomist import AGRONOMIST_PROMPT
from backend.app.ai.tools import search_library, search_publications

AGRONOMIST = Specialist(
    name="agronomist",
    handles="dehqonchilik bo'yicha maslahat: ekinlar, tuproq, sho'rlanish, sug'orish, o'simlik himoyasi, "
            "chorvachilik, iqlimga moslashish, agrotexnologiya",
    prompt=AGRONOMIST_PROMPT,
    tools=(search_publications, search_library),
)
