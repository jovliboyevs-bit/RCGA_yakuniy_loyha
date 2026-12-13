from pydantic import BaseModel
from typing import Optional, List

class AIChatMessage(BaseModel):
    role: str # "user" or "assistant"
    content: str

class AIChatRequest(BaseModel):
    message: str
    language: Optional[str] = "uz" # uz, ru, en
    category: Optional[str] = "general" # climate, soil, irrigation, policy
    history: Optional[List[dict]] = None # [{"role": "user", "content": "..."}, ...]
    session_id: Optional[str] = None
    api_key: Optional[str] = None  # visitor's own OpenRouter key (optional, never stored)
    model: Optional[str] = None  # OpenRouter model id, honoured only together with api_key

class AIModelsRequest(BaseModel):
    api_key: str

class AIModelInfo(BaseModel):
    id: str
    name: str
    context_length: Optional[int] = None
    # USD per 1M tokens; None when the price depends on the model OpenRouter routes to
    prompt_price: Optional[float] = None
    completion_price: Optional[float] = None

class AIModelsResponse(BaseModel):
    models: List[AIModelInfo]
    default_model: str

class AIChatSource(BaseModel):
    type: Optional[str] = None  # publication, resource, news, event, institution, indicator
    title: str
    doi: Optional[str] = None
    url: Optional[str] = None
    year: Optional[int] = None
    authors: Optional[str] = None

class AIChatResponse(BaseModel):
    response: str
    confidence: float = 0.98
    relevant_sources: List[AIChatSource] = []
    model_used: Optional[str] = "RCGA-AgroAI-Engine"

