"""How the agents are connected.

                  +--> agronomist ----+
                  |                   |
START --> router -+                   +--> writer --> END
                  |                   |
                  +--> portal_guide --+

The router picks one specialist, or both at once when a question has two parts.
Each specialist is a graph of its own (agents/specialist.py) that uses tools in a loop.

Print the current graph as a Mermaid diagram:  python -m backend.app.ai.build_graph
"""
from functools import lru_cache

from langgraph.graph import END, START, StateGraph
from langgraph.graph.state import CompiledStateGraph

from backend.app.ai.agents import DEFAULT_SPECIALIST, SPECIALISTS
from backend.app.ai.agents.router import build_router
from backend.app.ai.agents.specialist import build_specialist
from backend.app.ai.agents.writer import writer
from backend.app.ai.state import AgentContext, AgentState


@lru_cache(maxsize=1)
def build_graph() -> CompiledStateGraph:
    graph = StateGraph(AgentState, context_schema=AgentContext)

    graph.add_node("router", build_router(SPECIALISTS, DEFAULT_SPECIALIST))
    for name, specialist in SPECIALISTS.items():
        graph.add_node(name, build_specialist(specialist))
    graph.add_node("writer", writer)

    graph.add_edge(START, "router")
    graph.add_conditional_edges("router", lambda state: state["agents"], list(SPECIALISTS))
    for name in SPECIALISTS:
        graph.add_edge(name, "writer")
    graph.add_edge("writer", END)

    return graph.compile()


if __name__ == "__main__":
    print(build_graph().get_graph().draw_mermaid())
