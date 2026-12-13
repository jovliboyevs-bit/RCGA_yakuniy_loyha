"""
RCGA Assistant: the AI agent behind /api/v1/ai (built with LangGraph).

    service.py       entry point: picks the provider and runs the graph
    build_graph.py   how the agents are connected
    agents/          the agents: router, agronomist, portal_guide; writer joins their answers
    prompts/         what each agent is told (edit the assistant's behaviour here)
    tools/           read-only searches in the portal database
    state.py         data passed between the agents
    llm.py           language model clients (OpenRouter, OpenAI) and their errors
    openrouter.py    visitor's own key check and the list of models to choose from
    citations.py     turns [[event:3]] marks in an answer into the list of sources
    fallback.py      built-in answers used when no language model is available
    config.py        limits and addresses

To add a tool: write it in tools/, then list it in the agent that needs it.
To add an agent: add its prompt and a Specialist, then register it in agents/__init__.py.
"""
