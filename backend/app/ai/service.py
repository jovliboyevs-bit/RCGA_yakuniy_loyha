"""Entry point of the AI agent: picks the provider, runs the graph, falls back when nothing answers."""
from typing import Any, Dict, List, Optional

from langchain_core.language_models import BaseChatModel
from langchain_core.messages import AIMessage, AnyMessage, HumanMessage

from backend.app.ai import llm as providers
from backend.app.ai.build_graph import build_graph
from backend.app.ai.config import HISTORY_MESSAGES, MESSAGE_MAX_CHARS
from backend.app.ai.fallback import builtin_answer
from backend.app.ai.llm import LLMError
from backend.app.ai.openrouter import clean_model_id, clean_user_key
from backend.app.ai.state import AgentContext
from backend.app.core.config import settings
from backend.app.core.i18n import CAREC_LANGUAGES, DEFAULT_LANGUAGE


def _messages(question: str, history: Optional[List[Dict[str, Any]]]) -> List[AnyMessage]:
    turns = list(history or [])
    # The frontend already includes the current question as the last history item.
    if turns and turns[-1].get("role") == "user" and str(turns[-1].get("content", "")).strip() == question.strip():
        turns = turns[:-1]
    messages: List[AnyMessage] = []
    for turn in turns[-HISTORY_MESSAGES:]:
        content = str(turn.get("content") or "")[:MESSAGE_MAX_CHARS]
        if content:
            from_assistant = turn.get("role") in ("assistant", "model", "ai", "bot")
            messages.append(AIMessage(content) if from_assistant else HumanMessage(content))
    return [*messages, HumanMessage(question)]


def _run(llm: BaseChatModel, provider: str, messages: List[AnyMessage], language: str) -> Dict[str, Any]:
    result = build_graph().invoke({"messages": messages}, context=AgentContext(llm=llm, language=language))
    model = result["drafts"][0]["model"] or getattr(llm, "model_name", "")
    return {"answer": result["answer"], "sources": result["sources"], "model": f"{provider} · {model} (RCGA Agent)"}


def answer_question(question: str, language: Optional[str] = None, history: Optional[List[Dict[str, Any]]] = None,
                    api_key: Optional[str] = None, model: Optional[str] = None) -> Dict[str, Any]:
    """Answer one question. Returns answer, sources and model. Raises LLMError only for a visitor's own key."""
    language = language if language in CAREC_LANGUAGES else DEFAULT_LANGUAGE
    messages = _messages(question, history)

    if api_key:
        # Visitor's own key: they pay, so they choose the model. A failure is reported as is;
        # quietly answering with the site's key or the built-in engine would hide the problem.
        llm = providers.openrouter_llm(clean_user_key(api_key), clean_model_id(model or settings.OPENROUTER_MODEL))
        return _run(llm, "OpenRouter", messages, language)

    # Site's key: `model` is ignored, otherwise anyone could spend the site's credits on the most expensive one.
    if settings.OPENROUTER_API_KEY:
        try:
            return _run(providers.openrouter_llm(settings.OPENROUTER_API_KEY, settings.OPENROUTER_MODEL),
                        "OpenRouter", messages, language)
        except LLMError:
            pass  # already logged; try the next option
    if settings.OPENAI_API_KEY:
        try:
            return _run(providers.openai_llm(settings.OPENAI_API_KEY), "OpenAI", messages, language)
        except LLMError:
            pass
    return builtin_answer(question, language)
