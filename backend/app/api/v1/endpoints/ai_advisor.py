"""HTTP API of the RCGA Assistant. The agent itself lives in backend/app/ai."""
from fastapi import APIRouter, HTTPException, Request

from backend.app.ai.llm import LLMError
from backend.app.ai.openrouter import models_for_key
from backend.app.ai.service import answer_question
from backend.app.core.config import settings
from backend.app.core.limiter import limiter
from backend.app.schemas.ai import AIChatRequest, AIChatResponse, AIModelsRequest, AIModelsResponse

router = APIRouter()


def api_error(e: LLMError) -> HTTPException:
    status = {"rate_limited": 429, "provider_unavailable": 502}.get(e.code, 400)
    return HTTPException(status_code=status, detail={"code": e.code})


@router.post("/chat", response_model=AIChatResponse)
def ai_chat_advisory(req: AIChatRequest):
    try:
        result = answer_question(req.message, req.language, req.history, req.api_key, req.model)
    except LLMError as e:
        raise api_error(e) from None
    return {"response": result["answer"], "relevant_sources": result["sources"], "model_used": result["model"]}


@router.post("/models", response_model=AIModelsResponse)
@limiter.limit("10/minute")
def list_models_for_key(request: Request, req: AIModelsRequest):
    """Check a visitor's OpenRouter key and return the models they can choose from."""
    try:
        return {"models": models_for_key(req.api_key), "default_model": settings.OPENROUTER_MODEL}
    except LLMError as e:
        raise api_error(e) from None


@router.get("/status")
def get_ai_status():
    has_openrouter = bool(settings.OPENROUTER_API_KEY)
    has_openai = bool(settings.OPENAI_API_KEY)
    if has_openrouter:
        active_mode = f"OpenRouter Live ({settings.OPENROUTER_MODEL})"
    elif has_openai:
        active_mode = "OpenAI Live"
    else:
        active_mode = "RCGA Agro-Expert RAG Engine"
    return {
        "status": "online",
        "engine": active_mode,
        "has_external_key": has_openrouter or has_openai,
        "supported_languages": ["uz", "ru", "en"],
        "rag_connected": True
    }
