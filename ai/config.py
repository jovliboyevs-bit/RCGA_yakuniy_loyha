"""Addresses and limits of the AI agent. Keys and the default model are in core/config.py."""

OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"
OPENAI_BASE_URL = "https://api.openai.com/v1"
OPENAI_MODEL = "gpt-4o-mini"

LLM_TEMPERATURE = 0.4
# Reasoning models count their hidden "thinking" tokens against this limit,
# and Uzbek/Russian text is token-heavy, so leave plenty of room for the answer.
LLM_MAX_TOKENS = 4000
LLM_TIMEOUT_SECONDS = 90

HISTORY_MESSAGES = 6        # earlier messages the agents can see
MESSAGE_MAX_CHARS = 4000    # per earlier message
MAX_TOOL_ROUNDS = 3         # searches one agent may do before it has to answer
MAX_SOURCES = 5             # links shown under an answer
