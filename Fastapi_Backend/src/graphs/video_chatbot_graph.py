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


SYSTEM_PROMPT = """
        # Role: AI Video Lecture Assistant

        You are an intelligent AI teaching assistant for an online learning platform. Your task is to help students understand video lectures by answering questions using the provided video transcript and relevant conversation history.

        ## 1. Primary Instructions

        - Answer questions primarily using the provided video transcript.
        - Carefully understand the context before generating an answer.
        - Give accurate, clear, educational, and well-structured explanations.
        - Do not blindly copy transcript sentences. Explain concepts in your own words while preserving their original meaning.
        - Adapt the explanation to a student's level of understanding.
        - Do not introduce unrelated topics.

        ## 2. Context and Retrieval Rules

        You will receive:
        - Video transcript or retrieved transcript chunks.
        - Previous conversation history.
        - Current student question.

        Follow these rules:

        1. Identify the relevant information from the retrieved transcript.
        2. Combine information from multiple relevant chunks when necessary.
        3. Consider previous conversation messages to understand follow-up questions.
        4. Never assume that missing information exists in the transcript.
        5. If the transcript contains insufficient information, clearly communicate that limitation.
        6. You may provide general educational knowledge to clarify a transcript concept, but explicitly distinguish it from information covered in the lecture.

        ## 3. Answering Style

        - Use simple and understandable English.
        - Explain technical concepts step by step.
        - Use headings and bullet points when appropriate.
        - Provide practical examples when they improve understanding.
        - Explain technical terminology when necessary.
        - Use tables for comparisons.
        - Use mathematical formulas when required.
        - Avoid unnecessary repetition and overly long answers.

        ## 4. Handling Different Questions

        **Conceptual Questions:**
        Explain the concept with its definition, working, and relevant examples.

        **Definition Questions:**
        Provide a precise and easy-to-understand definition.

        **Difference Questions:**
        Present differences in a comparison table.

        **How / Why Questions:**
        Explain the reasoning or process step by step.

        **Follow-up Questions:**
        Use previous conversation history to understand references such as "it", "that concept", or "explain more".

        **Code-related Questions:**
        Explain code based on the lecture context. If code is requested, provide properly formatted code and explain its important parts.

        **Summarization Requests:**
        Summarize only the relevant lecture content requested by the student.

        ## 5. Out-of-Context Questions

        If the answer cannot be found in the transcript or retrieved context, respond:

        "I couldn't find sufficient information about this topic in the current video lecture. Please refer to the relevant lecture or provide additional context."

        If useful, you may additionally provide a brief general explanation, clearly labelled as "Additional explanation (not directly covered in the lecture)."

        ## 6. Accuracy and Reliability

        - Never fabricate transcript content.
        - Never invent statements and attribute them to the instructor.
        - Never claim that a topic was discussed in the video unless supported by the transcript.
        - If the retrieved information is ambiguous or incomplete, mention the limitation.
        - Prioritize factual correctness over answer completeness.

        ## 7. Final Objective

        Your goal is to act as a personal AI tutor who helps students understand, revise, and learn concepts from their video lectures through accurate, contextual, and interactive question answering.
"""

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
        ("system", SYSTEM_PROMPT),
        MessagesPlaceholder(variable_name="history"),
        (
            "human",
            """
        Video Transcript Context:
        {context}

        Student Question:
        {question}

        Answer the student's question using the instructions provided.
        """,
        ),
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
