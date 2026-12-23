from fastapi import APIRouter, Depends
from src.course.controller import (
    indexcourse,
    videoquestion,
    getvideotranscript,
    getvideonotes,
    getvideosummaru,
)
from src.utils.database import get_db
from pymongo.asynchronous.database import AsyncDatabase
from src.course.dtos import (
    Request_data_chatbot,
    Request_data_transcript,
    Request_data_studymaterial,
)
from src.utils.utils import isauthenticated

courses_router = APIRouter(prefix="/course")


@courses_router.post("/{course_id}/index")
async def index_course(
    course_id: str,
    db: AsyncDatabase = Depends(get_db),
):
    return await indexcourse(course_id, db)


@courses_router.post("/video/question")
async def video_question(
    body: Request_data_chatbot,
    user=Depends(isauthenticated),
):
    print(body)
    return await videoquestion(body)


@courses_router.post("/video/transcript")
async def get_video_transcript(
    body: Request_data_transcript,
    user=Depends(isauthenticated),
    db: AsyncDatabase = Depends(get_db),
):
    print(body)
    return await getvideotranscript(body, db)


@courses_router.post("/video/summary")
async def get_video_summary(
    body: Request_data_studymaterial,
    user=Depends(isauthenticated),
    db: AsyncDatabase = Depends(get_db),
):
    print(body)
    return await getvideosummaru(body, db)


@courses_router.post("/video/note")
async def get_video_notes(
    body: Request_data_studymaterial,
    db: AsyncDatabase = Depends(get_db),
):
    print(body)
    return await getvideonotes(body, db)
