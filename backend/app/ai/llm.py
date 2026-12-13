"""Language model clients. Every provider failure becomes an LLMError with a safe code."""
from typing import Sequence

from langchain_core.language_models import BaseChatModel
from langchain_core.messages import AIMessage, BaseMessage
from langchain_core.runnables import Runnable

from backend.app.ai import config


class LLMError(Exception):
    """The provider did not give an answer. `code` is safe to show to the client."""

    def __init__(self, code: str):
        super().__init__(code)
        self.code = code


def error_code_for(status: int) -> str:
    return {
        400: "model_unavailable",
        401: "invalid_key",
        402: "no_credits",
        403: "model_unavailable",
        404: "model_unavailable",
        429: "rate_limited",
    }.get(status, "provider_unavailable")


def openrouter_llm(api_key: str, model: str) -> BaseChatModel:
    # Keeps Gemini's `reasoning_details` between calls; without them it refuses to go on after a tool call.
    from langchain_openrouter import ChatOpenRouter

    llm = ChatOpenRouter(
        model=model,
        api_key=api_key,
        base_url=config.OPENROUTER_BASE_URL,
        temperature=config.LLM_TEMPERATURE,
        max_tokens=config.LLM_MAX_TOKENS,
        timeout=config.LLM_TIMEOUT_SECONDS * 1000,
        reasoning={"effort": "low"},  # keep thinking short for a chat advisor
    )
    # max_retries=0 would not do it: the SDK then falls back to its own default, retrying for up to an hour.
    llm.client.sdk_configuration.retry_config = None
    return llm


def openai_llm(api_key: str) -> BaseChatModel:
    from langchain_openai import ChatOpenAI

    return ChatOpenAI(
        model=config.OPENAI_MODEL,
        api_key=api_key,
        base_url=config.OPENAI_BASE_URL,
        temperature=config.LLM_TEMPERATURE,
        max_tokens=config.LLM_MAX_TOKENS,
        timeout=config.LLM_TIMEOUT_SECONDS,
        max_retries=0,
    )


def call_llm(llm: Runnable, messages: Sequence[BaseMessage]) -> AIMessage:
    try:
        answer = llm.invoke(list(messages))
    except Exception as e:
        status = getattr(e, "status_code", None)
        if not isinstance(status, int):
            print(f"LLM API error: {type(e).__name__}")
            raise LLMError("provider_unavailable") from None
        # Only the provider's message: the raw body also carries the key owner's user id.
        error = getattr(getattr(e, "data", None), "error", None)
        print(f"LLM API error: HTTP {status} {str(getattr(error, 'message', None) or type(e).__name__)[:300]}")
        raise LLMError(error_code_for(status)) from None
    if answer.response_metadata.get("finish_reason") == "length":
        print(f"LLM warning: answer cut at max_tokens={config.LLM_MAX_TOKENS}, usage={answer.usage_metadata}")
    return answer
