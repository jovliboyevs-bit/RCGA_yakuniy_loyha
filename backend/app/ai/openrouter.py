"""Visitor's own OpenRouter key: checking it and listing the models it can be used with.

The key arrives with each request, is used for that request only, and must never be stored or logged.
"""
import re
import time
from typing import Any, Dict, List, Optional

import requests

from backend.app.ai import config
from backend.app.ai.llm import LLMError, error_code_for

USER_KEY_RE = re.compile(r"sk-or-[A-Za-z0-9_-]{16,200}")
MODEL_ID_RE = re.compile(r"~?[A-Za-z0-9][A-Za-z0-9._:/-]{1,150}")
MODELS_CACHE_SECONDS = 3600
_models_cache: Dict[str, Any] = {"at": 0.0, "items": []}


def clean_user_key(api_key: str) -> str:
    key = api_key.strip()
    if not USER_KEY_RE.fullmatch(key):
        raise LLMError("invalid_key")
    return key


def clean_model_id(model: str) -> str:
    if not MODEL_ID_RE.fullmatch(model):
        raise LLMError("model_unavailable")
    return model


def _price_per_million(value: Any) -> Optional[float]:
    try:
        price = float(value)
    except (TypeError, ValueError):
        return None
    return round(price * 1_000_000, 4) if price >= 0 else None


def _can_be_agent(m: Dict[str, Any]) -> bool:
    """Text models that answer live (not ":batch" variants) and can use the search tools."""
    return (
        (m.get("architecture") or {}).get("output_modalities") == ["text"]
        and MODEL_ID_RE.fullmatch(m["id"]) is not None
        and "/api/v1/chat/completions" in m.get("endpoints", ["/api/v1/chat/completions"])
        and "tools" in m.get("supported_parameters", ["tools"])
    )


def list_models() -> List[Dict[str, Any]]:
    """Models a visitor can choose from, from OpenRouter's public list (cached for an hour)."""
    if _models_cache["items"] and time.monotonic() - _models_cache["at"] < MODELS_CACHE_SECONDS:
        return _models_cache["items"]
    try:
        resp = requests.get(f"{config.OPENROUTER_BASE_URL}/models", timeout=30)
        resp.raise_for_status()
        items = []
        for m in filter(_can_be_agent, resp.json()["data"]):
            pricing = m.get("pricing") or {}
            items.append({
                "id": m["id"],
                "name": m.get("name") or m["id"],
                "context_length": m.get("context_length"),
                "prompt_price": _price_per_million(pricing.get("prompt")),
                "completion_price": _price_per_million(pricing.get("completion")),
            })
        items.sort(key=lambda m: m["name"].lower())
        _models_cache.update(at=time.monotonic(), items=items)
    except Exception as e:
        print(f"OpenRouter model list error: {type(e).__name__}")
    return _models_cache["items"]


def models_for_key(api_key: str) -> List[Dict[str, Any]]:
    """Check the key with OpenRouter, then return the models. Raises LLMError."""
    key = clean_user_key(api_key)
    try:
        resp = requests.get(f"{config.OPENROUTER_BASE_URL}/key", headers={"Authorization": f"Bearer {key}"}, timeout=20)
    except requests.RequestException as e:
        print(f"OpenRouter key check error: {type(e).__name__}")
        raise LLMError("provider_unavailable") from None
    if not resp.ok:
        raise LLMError("invalid_key" if resp.status_code in (401, 403) else error_code_for(resp.status_code))
    models = list_models()
    if not models:
        raise LLMError("provider_unavailable")
    return models
