from src.chatbot.dtos import Request_data_chatbotvideo, Request_data_chatbot
from src.graphs.video_chatbot_graph import chatbot
from langchain_core.messages import HumanMessage


async def chatbotask(body: Request_data_chatbot, user, chatbot):

    config = {"configurable": {"thread_id": body.conversation_id}}

    response = await chatbot.ainvoke(
        {
            "conversation_id": body.conversation_id,
            "messages": [HumanMessage(content=body.question)],
            "user_id": user["_id"],
            "arguments": {},
            "permission": False,
            "reason": "",
            "response": "",
            "tool_name": None,
            "tool_result": None,
            "user_role": user["role"],
        },
        config=config,
    )

    ai_answer = response["messages"][-1].content

    print(response)

    print(ai_answer)

    return ai_answer


async def videoquestion(body: Request_data_chatbotvideo):
    config = {"configurable": {"thread_id": body.conversation_id}}

    response = chatbot.invoke(
        {
            "conversation_id": body.conversation_id,
            "course_id": body.course_id,
            "video_id": body.video_id,
            "messages": [HumanMessage(content=body.question)],
        },
        config=config,
    )

    ai_answer = response["messages"][-1].content

    print(ai_answer)

    return ai_answer
