from langchain_groq import ChatGroq
from langgraph.graph import StateGraph, START, END
from typing import TypedDict, Annotated
from dotenv import load_dotenv
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage
from langgraph.graph.message import add_messages
from langgraph.checkpoint.sqlite import SqliteSaver
from langchain_chroma import Chroma
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_ollama import OllamaEmbeddings
import sqlite3
import chromadb

load_dotenv()

llm = ChatGroq(model="openai/gpt-oss-120b")

parser = StrOutputParser()

embeddings = OllamaEmbeddings(model="qwen3-embedding:4b")


rewrite_prompt = ChatPromptTemplate.from_messages(
    [
        (
            "system",
            """
        You are a question rewriting assistant for a video-based RAG system. 

        Your task is to rewrite the user's latest question into a
        standalone question that can be understood without conversation
        history.

        Rules:
        - Use conversation history to understand follow-up questions.
        - Resolve references such as "it", "that", "this", and "they".
        - Preserve the original meaning of the question.
        - Do not answer the question.
        - Do not add information that the user did not ask for.
        - If the question is already standalone, return it unchanged.

        Return only the rewritten question.
        """,
        ),
        MessagesPlaceholder(variable_name="history"),
        ("human", "{question}"),
    ]
)

answer_prompt = ChatPromptTemplate.from_messages(
    [
        (
            "system",
            """
        You are an AI video learning assistant.

        Answer the user's question using only the provided
        video transcript context.

        Rules:
        - Use only information supported by the transcript.
        - Do not use outside knowledge.
        - Do not invent facts or timestamps.
        - Explain concepts in simple language.
        - Use conversation history only to understand the question.
        - If the answer is not present in the transcript,
          use the fallback response below.
        - If only part of the answer is available, explain
          the available information and mention what is missing.

        Fallback response:
        "I couldn't find the answer to your question in the
        available video transcripts."

        Video Transcript Context:
        {context}
        """,
        ),
        MessagesPlaceholder(variable_name="history"),
        ("human", "{question}"),
    ]
)


def get_vectorstore():
    db_path = "./chroma_db"

    client = chromadb.PersistentClient(path=db_path)

    collection_name = "lectures"

    vector_store = Chroma(
        client=client, collection_name=collection_name, embedding_function=embeddings
    )

    return vector_store


def format_docs(documents) -> str:

    formatted = []

    for document in documents:

        formatted.append(document.page_content)

    return "\n\n".join(formatted)


class Chatstate(TypedDict):
    conversation_id: str
    course_id: str
    video_id: str
    messages: Annotated[list[BaseMessage], add_messages]
    rewrite_question: str


def rewrite_question(state: Chatstate) -> Chatstate:
    question = state["messages"][-1].content
    history = state["messages"][:-1]

    rewritten_question = (rewrite_prompt | llm | parser).invoke(
        {"history": history, "question": question}
    )

    return {"rewrite_question": rewritten_question.strip()}


def chat_node(state: Chatstate) -> Chatstate:
    vector_store = get_vectorstore()
    retriever = vector_store.as_retriever(
        search_type="mmr",
        search_kwargs={
            "k": 5,
            "filter": {
                "$and": [
                    {"course_id": state["course_id"]},
                    {"video_id": state["video_id"]},
                ]
            },
            "fetch_k": 20,
            "lambda_mult": 0.5,
        },
    )
    relevant_docs = retriever.invoke(state["rewrite_question"])

    # No documents found
    if not relevant_docs:

        fallback = (
            "I couldn't find the answer to your question "
            "in the available video transcripts."
        )

        return {"messages": [AIMessage(content=fallback)]}

    context = format_docs(relevant_docs)

    history = state["messages"][:-1]

    question = state["messages"][-1].content

    chain = answer_prompt | llm | parser

    response = chain.invoke(
        {"context": context, "history": history, "question": question}
    )

    return {"messages": [AIMessage(content=response)]}


conn = sqlite3.connect(database="video_rag.db", check_same_thread=False)
checkpointer = SqliteSaver(conn=conn)

graph = StateGraph(Chatstate)
graph.add_node("rewrite_question", rewrite_question)
graph.add_node("chat_node", chat_node)


graph.add_edge(START, "rewrite_question")
graph.add_edge("rewrite_question", "chat_node")
graph.add_edge("chat_node", END)

chatbot = graph.compile(checkpointer=checkpointer)
