from bson import ObjectId
from pymongo.asynchronous.database import AsyncDatabase
from src.course.dtos import Request_data_chatbot
from src.graphs.video_chatbot_graph import chatbot
from langchain_core.messages import HumanMessage
from tasks import embed_course_task
from fastapi.responses import JSONResponse
from bson import ObjectId


async def indexcourse(course_id: str, db: AsyncDatabase):
    if not ObjectId.is_valid(course_id):
        return JSONResponse(
            status_code=400,
            content={
                "success": False,
                "message": "Invalid course ID",
            },
        )

    print(course_id)

    course = await db["courses"].find_one({"_id": ObjectId(course_id)})

    print(course)

    if not course:
        return JSONResponse(
            status_code=404,
            content={
                "success": False,
                "message": "Course not found",
            },
        )

    try:

        # Send job to Celery
        task = embed_course_task.delay(course_id)

        return JSONResponse(
            status_code=202,
            content={
                "success": True,
                "message": "Course embedding queued successfully",
                "task_id": task.id,
                "embeddingStatus": "pending",
            },
        )

    except Exception as error:

        return JSONResponse(
            status_code=500,
            content={
                "success": False,
                "message": "Failed to queue embedding job" + f"{error}",
            },
        )


async def videoquestion(body: Request_data_chatbot):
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
