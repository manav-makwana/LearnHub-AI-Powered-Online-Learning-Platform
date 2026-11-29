from fastapi import APIRouter, Depends, BackgroundTasks
from src.course.controller import indexcourse, videoquestion
from src.utils.database import get_db
from pymongo.asynchronous.database import AsyncDatabase
from src.course.dtos import Request_data_chatbot

courses_router = APIRouter(prefix="/course")


@courses_router.post("/{course_id}/index")
async def index_course(
    course_id: str,
    bg_task: BackgroundTasks,
    db: AsyncDatabase = Depends(get_db),
):
    return await indexcourse(course_id, db, bg_task)


@courses_router.post("/video/question")
async def video_question(
    body: Request_data_chatbot,
):
    return await videoquestion(body)
