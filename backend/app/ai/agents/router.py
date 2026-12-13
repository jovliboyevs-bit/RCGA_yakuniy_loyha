"""Decides which specialists a question needs."""
from typing import Any, Dict, Mapping

from langchain_core.messages import HumanMessage, SystemMessage
from langgraph.runtime import Runtime

from backend.app.ai.agents.specialist import Specialist
from backend.app.ai.llm import call_llm
from backend.app.ai.prompts.router import ROUTER_PROMPT
from backend.app.ai.state import AgentContext, AgentState


def build_router(specialists: Mapping[str, Specialist], default: str):
    prompt = ROUTER_PROMPT.format(
        specialists="\n".join(f"- {s.name}: {s.handles}" for s in specialists.values()), default=default,
    ).strip()

    def router(state: AgentState, runtime: Runtime[AgentContext]) -> Dict[str, Any]:
        *earlier, question = state["messages"]
        # One quoted text instead of a chat, so that the model sorts the question and does not answer it.
        lines = [f"{'Foydalanuvchi' if m.type == 'human' else 'Yordamchi'}: {m.text[:300]}" for m in earlier[-2:]]
        text = ("Oldingi suhbat:\n" + "\n".join(lines) + "\n\n" if lines else "") + f"Savol: {question.text}\n\nMutaxassis:"
        # Plain words rather than structured output, which many of the selectable models do not support.
        answer = call_llm(runtime.context.llm, [SystemMessage(prompt), HumanMessage(text)]).text.lower()
        chosen = sorted((name for name in specialists if name in answer), key=answer.index)  # in the question's order
        return {"agents": chosen or [default]}

    return router
