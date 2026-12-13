"""A specialist: an agent that searches the portal with its tools until it can answer.

          +--------> tools --------+
          |                        |
START -> think <-------------------+
          |
          +--------> END
"""
from dataclasses import dataclass
from typing import Any, Callable, Dict, Tuple

from langchain_core.messages import AIMessage, SystemMessage, ToolMessage
from langchain_core.tools import BaseTool
from langgraph.graph import END, START, StateGraph
from langgraph.prebuilt import ToolNode
from langgraph.prebuilt.tool_node import ToolInvocationError
from langgraph.runtime import Runtime

from backend.app.ai.config import MAX_TOOL_ROUNDS
from backend.app.ai.llm import LLMError, call_llm
from backend.app.ai.prompts.common import specialist_prompt
from backend.app.ai.state import AgentContext, AgentState, SpecialistState


@dataclass(frozen=True)
class Specialist:
    name: str                       # the router answers with this word
    handles: str                    # told to the router
    prompt: str
    tools: Tuple[BaseTool, ...]


def _tool_error(e: Exception) -> str:
    """What the model sees when a tool fails. Wrong arguments it can fix; anything else is our problem."""
    if isinstance(e, ToolInvocationError):
        return str(e)
    print(f"AI tool error: {type(e).__name__}: {e}")
    return "Qidiruv hozir ishlamayapti. Bu ma'lumotni topa olmaganingizni ayting."


def build_specialist(spec: Specialist) -> Callable[[AgentState, Runtime[AgentContext]], Dict[str, Any]]:
    """Compile the specialist's own graph and return it as one node of the main graph."""

    def think(state: SpecialistState, runtime: Runtime[AgentContext]) -> Dict[str, Any]:
        rounds = sum(1 for m in state["messages"] if isinstance(m, AIMessage) and m.tool_calls)
        # The tools stay listed even when they may no longer be used: providers reject earlier calls otherwise.
        choice = {"tool_choice": "none"} if rounds >= MAX_TOOL_ROUNDS else {}
        llm = runtime.context.llm.bind_tools(spec.tools, **choice)
        return {"messages": [call_llm(llm, [state["system"], *state["messages"]])]}

    def after_think(state: SpecialistState) -> str:
        calls = [m for m in state["messages"] if isinstance(m, AIMessage) and m.tool_calls]
        return "tools" if state["messages"][-1].tool_calls and len(calls) <= MAX_TOOL_ROUNDS else END

    graph = StateGraph(SpecialistState, context_schema=AgentContext)
    graph.add_node("think", think)
    graph.add_node("tools", ToolNode(list(spec.tools), handle_tool_errors=_tool_error))
    graph.add_edge(START, "think")
    graph.add_conditional_edges("think", after_think, ["tools", END])
    graph.add_edge("tools", "think")
    compiled = graph.compile()

    def run(state: AgentState, runtime: Runtime[AgentContext]) -> Dict[str, Any]:
        only = spec.handles if len(state["agents"]) > 1 else ""
        system = SystemMessage(specialist_prompt(spec.prompt, runtime.context.language, only))
        messages = compiled.invoke({"system": system, "messages": state["messages"]}, context=runtime.context)["messages"]
        answer = messages[-1]
        if not answer.text.strip():
            print(f"LLM API error: empty answer from {spec.name}, finish_reason={answer.response_metadata.get('finish_reason')}")
            raise LLMError("provider_unavailable")
        found = [source for m in messages if isinstance(m, ToolMessage) for source in m.artifact or []]
        draft = {"agent": spec.name, "text": answer.text, "model": answer.response_metadata.get("model_name") or ""}
        return {"drafts": [draft], "found": found}

    return run
