"""Shared fixtures of the AI tests: a fake OpenRouter/OpenAI on localhost and a small portal database."""
import json
import os
import sys
import threading
from datetime import datetime, timedelta
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

SITE_KEY = "sk-or-v1-" + "b" * 64
USER_KEY = "sk-or-v1-" + "a" * 64
OPENAI_KEY = "sk-test-openai"


class FakeProvider:
    """Answers like OpenRouter and OpenAI. Tests set `reply` and the statuses, then read `chats`."""

    def __init__(self):
        self.key_status = 200
        self.chat_status = {}           # API key -> HTTP status
        self.models = []
        self.chats = []                 # [{"key", "body", "api"}]
        self.other_requests = 0
        self.route = "portal_guide"     # what the model answers as the router
        self.reply = lambda body: "Javob"

    def chat(self, api, key, body):
        self.chats.append({"api": api, "key": key, "body": body})
        status = self.chat_status.get(key, 200)
        if status != 200:
            return status, {"error": {"code": status, "message": "provider error"}, "user_id": "user_secret"}
        reply = self.route if is_router(body) else self.reply(body)
        message = {"role": "assistant", **({"content": reply} if isinstance(reply, str) else reply)}
        return 200, {
            "id": "gen-1", "object": "chat.completion", "created": 1, "model": body["model"], "system_fingerprint": None,
            "choices": [{"index": 0, "finish_reason": "tool_calls" if message.get("tool_calls") else "stop", "message": message}],
            "usage": {"prompt_tokens": 1, "completion_tokens": 1, "total_tokens": 2},
        }


def is_router(body):
    return "tools" not in body


def call(name, **args):
    """A model reply that asks for a tool."""
    return {"content": "", "tool_calls": [{"id": f"call_{name}", "type": "function",
                                           "function": {"name": name, "arguments": json.dumps(args)}}]}


def tool_results(body):
    return [json.loads(m["content"]) for m in body["messages"] if m["role"] == "tool"]


@pytest.fixture
def provider(monkeypatch):
    from backend.app.ai import config, openrouter
    from backend.app.core.config import settings
    from backend.app.core.limiter import limiter

    fake = FakeProvider()

    class Handler(BaseHTTPRequestHandler):
        def send(self, status, data):
            payload = json.dumps(data).encode()
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)

        def do_GET(self):
            fake.other_requests += 1
            self.send(fake.key_status, {"data": {}}) if self.path.endswith("/key") else self.send(200, {"data": fake.models})

        def do_POST(self):
            body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            api = self.path.strip("/").split("/")[0]
            self.send(*fake.chat(api, self.headers["Authorization"].removeprefix("Bearer "), body))

        def log_message(self, *args):
            pass

    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    address = f"http://127.0.0.1:{server.server_port}"
    monkeypatch.setattr(config, "OPENROUTER_BASE_URL", f"{address}/openrouter")
    monkeypatch.setattr(config, "OPENAI_BASE_URL", f"{address}/openai")
    monkeypatch.setattr(openrouter, "_models_cache", {"at": 0.0, "items": []})
    monkeypatch.setattr(settings, "OPENROUTER_API_KEY", SITE_KEY)
    monkeypatch.setattr(settings, "OPENROUTER_MODEL", "site/default")
    monkeypatch.setattr(settings, "OPENAI_API_KEY", "")
    limiter.reset()
    yield fake
    server.shutdown()
    server.server_close()


@pytest.fixture
def portal(monkeypatch, tmp_path):
    """A database with public and non-public content. Returns its session factory."""
    from sqlalchemy import create_engine
    from sqlalchemy.orm import sessionmaker

    import backend.app.main  # noqa: F401  registers every model
    from backend.app.db import database
    from backend.app.models.event import Event, EventRegistration
    from backend.app.models.institution import Institution
    from backend.app.models.news import News
    from backend.app.models.publication import Publication
    from backend.app.models.resource import Indicator, IndicatorValue, Resource

    engine = create_engine(f"sqlite:///{tmp_path / 'portal.db'}", connect_args={"check_same_thread": False})
    database.Base.metadata.create_all(engine)
    factory = sessionmaker(bind=engine)
    now = datetime.utcnow()
    with factory() as db:
        db.add_all([
            Publication(id=1, title={"uz": "Tomchilatib sug‘orish", "ru": "Капельное орошение"}, abstract={"uz": "Suv tejash"},
                        authors="A. Karimov", doi="10.1/real", category="Suv", published_year=2025),
            Publication(id=2, title={"uz": "Tuproq unumdorligi"}, abstract={"uz": "Gumus"}, authors="B. Aliyev", category="Tuproq"),
            News(id=1, slug="n1", title={"uz": "Yangi laboratoriya"}, content={"uz": "Toshkentda ochildi"}, category="Texnologiya"),
            Event(id=1, title={"uz": "Kelgusi forum"}, location="Toshkent", event_date=now + timedelta(days=9), status="upcoming"),
            # Nobody changed the status after the day had passed.
            Event(id=2, title={"uz": "Eski seminar"}, location="Olmaota", event_date=now - timedelta(days=9), status="upcoming"),
            EventRegistration(event_id=1, full_name="Maxfiy Shaxs", email="private@example.com"),
            Institution(id=1, name={"uz": "TIQXMMI"}, country="UZ"),
            Institution(id=2, name={"uz": "QozMAU"}, country="KZ"),
            Resource(id=1, section="good-practices", theme="water-management", title={"uz": "Suv tejash tajribasi"}, status="published"),
            Resource(id=2, section="good-practices", title={"uz": "Suv qoralama"}, status="draft"),
            Resource(id=3, section="good-practices", title={"uz": "Suv ko'rib chiqilmoqda"}, status="pending", review_note="ichki izoh"),
            Indicator(id=1, theme="pest-disease", code="PEST-01", name={"uz": "Zararlangan maydon"}, unit="ha"),
            Indicator(id=2, theme="pest-disease", code="PEST-02", name={"uz": "Eski ko'rsatkich"}, is_active=False),
            IndicatorValue(indicator_id=1, institution_id=1, year=2025, value=120.5, status="published"),
            IndicatorValue(indicator_id=1, institution_id=2, year=2025, value=999.0, status="pending"),
        ])
        db.commit()
    monkeypatch.setattr(database, "SessionLocal", factory)
    yield factory
    engine.dispose()
