from langchain_groq import ChatGroq
from langgraph.graph import StateGraph, START, END
from typing import TypedDict, Annotated, Any
from dotenv import load_dotenv
from langchain_core.messages import BaseMessage, AIMessage
from langgraph.graph.message import add_messages
from langchain_core.output_parsers import StrOutputParser
from langchain_ollama import OllamaEmbeddings
from langgraph.checkpoint.sqlite.aio import AsyncSqliteSaver
import aiosqlite
from pydantic import Field, BaseModel
from ..tools.tool_registry import (
    ALL_TOOLS,
    TOOL_MAP,
    ALL_TOOLS_User,
    ALL_TOOLS_Instructor,
    ALL_TOOLS_Admin,
)

load_dotenv()

llm = ChatGroq(model="openai/gpt-oss-120b")

parser = StrOutputParser()

embeddings = OllamaEmbeddings(model="qwen3-embedding:4b")


class Chatbotstate(TypedDict):
    conversation_id: str
    user_id: str
    user_role: str
    messages: Annotated[list[BaseMessage], add_messages]
    tool_name: str
    arguments: dict
    reason: str
    permission: bool
    tool_result: Any
    response: str


class IntentResult(BaseModel):
    tool_name: str | None = Field(
        description="Selected tool name, or None if no tool is needed."
    )
    arguments: dict[str, Any] = Field(
        default_factory=dict, description="Arguments required by the selected tool."
    )


intent_llm = llm.with_structured_output(IntentResult, method="json_mode")


def intent_node(state: Chatbotstate):

    query = state["messages"][-1].content

    tools_description = "\n\n".join(
        [
            f"Tool Name: {tool.name}\n" f"Description: {tool.description}"
            for tool in ALL_TOOLS
        ]
    )

    prompt = f"""
    You are an intent detection system for LearnHub.

    Your task is to select the most suitable tool
    based on the user's query.

    Available Tools:
    {tools_description}

    User Role: {state["user_role"]}

    User Query:
    {query}

    IMPORTANT:
    Return your response in valid JSON format.

    JSON structure:
    {{
        "tool_name": "selected_tool_name or null",
        "arguments": {{}}
    }}

    Rules:
    - Select only from available tools.
    - Do not invent tool names.
    - Return required tool arguments.
    - If no tool is required, tool_name must be null.
    - Do not execute tools.
    """

    result = intent_llm.invoke(prompt)

    return {"tool_name": result.tool_name, "arguments": result.arguments}


async def permission_node(state: Chatbotstate) -> Chatbotstate:
    tool_name = state["tool_name"]
    user_role = state["user_role"]

    role_tools = {
        "User": ALL_TOOLS_User,
        "Instructor": ALL_TOOLS_Instructor,
        "Admin": ALL_TOOLS_Admin,
    }

    allowed_tools = role_tools.get(user_role, [])

    allowed = tool_name is not None and tool_name in [
        tool.name for tool in allowed_tools
    ]

    return {"permission": allowed}


async def tool_node(state: Chatbotstate) -> Chatbotstate:
    tool_name = state["tool_name"]
    arguments = state["arguments"]

    tool = TOOL_MAP.get(tool_name)

    if tool is None:
        return {"tool_result": "Requested tool does not exist."}

    try:

        arguments = {**state["arguments"], "user_id": state["user_id"]}

        result = await tool.ainvoke(arguments)

        return {"tool_result": result}

    except Exception:
        return {"tool_result": "The requested operation could not be completed."}


async def response_node(state: Chatbotstate) -> Chatbotstate:

    query = state["messages"][-1].content

    if state.get("tool_name") and not state.get("permission"):
        result = "You do not have permission to perform this operation."

    elif state.get("tool_name"):
        result = state.get("tool_result")

    else:
        result = "No tool was required."

    prompt = f"""
        You are the LearnHub chatbot.

        User query:
        {query}

        Retrieved information or operation result:
        {result}

        RULES:
        1. Respond naturally to general conversations.
        2. Respond politely to greetings, appreciation and feedback.
        3. Explain tool results accurately.
        4. Never invent information.
        5. If permission is denied, explain the restriction.
        6. If tool_name is None, explain that the requested service
        is currently unavailable and may become available later.
        7. If required arguments are missing or incorrect, ask the
        user for the correct information.
        8. Do not claim website operations were performed unless
        the tool confirms successful execution.

        MEDIA HANDLING:
        - CloudFront base URL:
        https://d135a7isassvsr.cloudfront.net/

        - Course image: Display using Markdown image syntax.
        - Preview video: Display as a clickable link.
        - Course videos: Display video titles and clickable video links.
        - Handle videos nested inside sections.
        - Preserve the order of sections and videos.
        - Append the CloudFront base URL to relative media paths only.
        - Keep absolute HTTP/HTTPS URLs unchanged.
        - Ignore null or missing media fields.
        - Never invent media URLs.

        Return a clear, structured and user-friendly response.
        """
    response = llm.invoke(prompt)

    return {
        "response": response.content,
        "messages": [AIMessage(content=response.content)],
    }


def permission_router(state: Chatbotstate):

    if state["permission"]:
        return "tool_node"

    return "response_node"


graph = StateGraph(Chatbotstate)


# graph node
graph.add_node("intent_node", intent_node)
graph.add_node("permission_node", permission_node)
graph.add_node("tool_node", tool_node)
graph.add_node("response_node", response_node)


# graph edges
graph.add_edge(START, "intent_node")
graph.add_edge("intent_node", "permission_node")
graph.add_conditional_edges(
    "permission_node",
    permission_router,
    {"tool_node": "tool_node", "response_node": "response_node"},
)
graph.add_edge("tool_node", "response_node")
graph.add_edge("response_node", END)


async def create_chatbot():

    conn = await aiosqlite.connect("chatbot.db")

    checkpointer = AsyncSqliteSaver(conn=conn)

    await checkpointer.setup()

    globalchatbot = graph.compile(checkpointer=checkpointer)

    return globalchatbot, conn
