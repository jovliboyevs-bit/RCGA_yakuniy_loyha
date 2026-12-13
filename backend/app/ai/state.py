"""Data passed between the agents of one question."""
import operator
from dataclasses import dataclass, field
from typing import Annotated, List, TypedDict

from langchain_core.language_models import BaseChatModel
from langchain_core.messages import AnyMessage, SystemMessage
from langgraph.graph.message import add_messages


class Source(TypedDict, total=False):
    ref: str        # "publication:12", what the model cites
    type: str
    title: str
    url: str
    doi: str
    year: int
    authors: str


class Draft(TypedDict):
    agent: str
    text: str
    model: str      # the model that really answered (differs from the request for auto-routers)


class AgentState(TypedDict, total=False):
    messages: List[AnyMessage]                          # earlier messages and the question
    agents: List[str]                                   # chosen by the router
    drafts: Annotated[List[Draft], operator.add]        # one per agent, may arrive in parallel
    found: Annotated[List[Source], operator.add]        # everything the tools returned
    answer: str
    sources: List[Source]                               # only what the answer cites


class SpecialistState(TypedDict):
    system: SystemMessage
    messages: Annotated[List[AnyMessage], add_messages]


@dataclass
class AgentContext:
    """Per-request settings. The model client holds an API key, so it stays out of the state."""
    llm: BaseChatModel = field(repr=False)
    language: str
