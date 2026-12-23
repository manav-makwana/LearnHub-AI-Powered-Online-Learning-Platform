import asyncio
from bson import ObjectId
from celery_app import celery
from src.course.model import CourseModel
from src.course.functions.embed_videos import embed_course_videos
from pymongo import AsyncMongoClient
from src.utils.settings import settings


async def process_course_embedding(course_id: str):

    client = AsyncMongoClient(settings.MONGO_URL)

    db = client[settings.DB_NAME]

    try:
        object_id = ObjectId(course_id)

        # Update status
        await db["courses"].update_one(
            {"_id": object_id},
            {"$set": {"embeddingStatus": "processing"}},
        )

        # Fetch course
        course = await db["courses"].find_one({"_id": object_id})

        if not course:
            raise ValueError("Course not found")

        # Validate course
        course_data = CourseModel.model_validate(course)
        course_data_list = course_data.model_dump(by_alias=True)

        # Generate embeddings
        await embed_course_videos(course_data_list,db)

        return {
            "success": True,
            "message": "Course embedding completed",
        }

    except Exception as error:
        raise


@celery.task(
    bind=True,
    name="tasks.embed_course_task",
    max_retries=3,
)
def embed_course_task(self, course_id: str):
    try:
        return asyncio.run(process_course_embedding(course_id))

    except Exception as error:
        raise self.retry(
            exc=error,
            countdown=30,
        )
