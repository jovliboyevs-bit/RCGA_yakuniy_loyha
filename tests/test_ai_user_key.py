"""Visitor's own OpenRouter key: key check, model list, model choice and error reporting."""
import pytest
from fastapi.testclient import TestClient

from backend.app.main import app
from tests.conftest import SITE_KEY, USER_KEY

client = TestClient(app)
MODELS = [
    {"id": "acme/writer", "name": "Acme: Writer", "context_length": 8000, "supported_parameters": ["tools", "temperature"],
     "architecture": {"output_modalities": ["text"]}, "pricing": {"prompt": "0.0000005", "completion": "0.000002"}},
    {"id": "acme/writer:batch", "name": "Acme: Writer (batch)", "endpoints": ["/api/v1/batches"],
     "architecture": {"output_modalities": ["text"]}, "pricing": {"prompt": "0.0000002", "completion": "0.000001"}},
    {"id": "acme/no-tools", "name": "Acme: No tools", "supported_parameters": ["temperature"],
     "architecture": {"output_modalities": ["text"]}, "pricing": {"prompt": "0", "completion": "0"}},
    {"id": "acme/painter", "name": "Acme: Painter",
     "architecture": {"output_modalities": ["image", "text"]}, "pricing": {"prompt": "0", "completion": "0"}},
    {"id": "acme/auto", "name": "Acme: Auto",
     "architecture": {"output_modalities": ["text"]}, "pricing": {"prompt": "-1", "completion": "-1"}},
]


@pytest.fixture(autouse=True)
def models(provider, portal):
    provider.models = MODELS


def chat(**extra):
    return client.post("/api/v1/ai/chat", json={"message": "Suv haqida ayting", **extra})


def used(provider):
    return {(c["key"], c["body"]["model"]) for c in provider.chats}


def test_valid_key_returns_models_that_can_be_the_agent(provider):
    resp = client.post("/api/v1/ai/models", json={"api_key": f"  {USER_KEY}\n"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["default_model"] == "site/default"
    assert [m["id"] for m in data["models"]] == ["acme/auto", "acme/writer"]
    auto, writer = data["models"]
    assert (writer["prompt_price"], writer["completion_price"]) == (0.5, 2.0)
    assert auto["prompt_price"] is None


@pytest.mark.parametrize("key", ["", "AIzaSyExampleExampleExample", "sk-or-v1-" + "a" * 64 + "\r\nX-Evil: 1"])
def test_malformed_key_never_leaves_the_server(provider, key):
    resp = client.post("/api/v1/ai/models", json={"api_key": key})
    assert (resp.status_code, resp.json()["detail"]) == (400, {"code": "invalid_key"})
    if key:
        resp = chat(api_key=key)
        assert (resp.status_code, resp.json()["detail"]) == (400, {"code": "invalid_key"})
    assert provider.other_requests == 0 and provider.chats == []


def test_key_refused_by_openrouter(provider):
    provider.key_status = 401
    resp = client.post("/api/v1/ai/models", json={"api_key": USER_KEY})
    assert (resp.status_code, resp.json()["detail"]["code"]) == (400, "invalid_key")


def test_chat_uses_visitor_key_and_model(provider):
    resp = chat(api_key=USER_KEY, model="acme/writer")
    assert resp.status_code == 200
    assert "acme/writer" in resp.json()["model_used"]
    assert used(provider) == {(USER_KEY, "acme/writer")}


def test_model_is_ignored_without_own_key(provider):
    assert chat(model="acme/most-expensive").status_code == 200
    assert used(provider) == {(SITE_KEY, "site/default")}


@pytest.mark.parametrize("status,code", [(401, "invalid_key"), (402, "no_credits"), (404, "model_unavailable"), (429, "rate_limited"), (500, "provider_unavailable")])
def test_visitor_key_failure_is_reported_and_never_falls_back(provider, capsys, status, code):
    provider.chat_status[USER_KEY] = status
    resp = chat(api_key=USER_KEY, model="acme/writer")
    assert resp.status_code >= 400
    assert resp.json()["detail"]["code"] == code
    assert len(provider.chats) == 1 and used(provider) == {(USER_KEY, "acme/writer")}
    out = capsys.readouterr().out
    assert USER_KEY not in out and "user_secret" not in out


def test_site_key_failure_still_gets_builtin_answer(provider):
    provider.chat_status[SITE_KEY] = 500
    resp = chat()
    assert resp.status_code == 200
    assert resp.json()["model_used"].startswith("RCGA-AgroAI-Engine")
