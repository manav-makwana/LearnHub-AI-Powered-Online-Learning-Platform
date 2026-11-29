from bson import ObjectId
from fastapi import BackgroundTasks
from src.course.model import CourseModel
from pymongo.asynchronous.database import AsyncDatabase
from src.course.functions.embed_videos import embed_course_videos
from src.course.dtos import Request_data_chatbot
from src.graphs.video_chatbot_graph import chatbot
from langchain_core.messages import HumanMessage


async def indexcourse(course_id: str, db: AsyncDatabase, bg_task: BackgroundTasks):
    if not ObjectId.is_valid(course_id):
        return {"status_code": 400, "message": "Invalid course ID", "success": False}

    course = await db["courses"].find_one({"_id": ObjectId(course_id)})

    if not course:
        return {"status_code": 404, "message": "Course not found", "success": False}

    course_data = CourseModel.model_validate(course)

    course_data_list = course_data.model_dump(by_alias=True)

    bg_task.add_task(embed_course_videos, course_data_list)

    return {"status_code": 202, "message": "Course embedding started", "success": True}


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
