from langchain_core.tools import tool
from bson import ObjectId
from bson.errors import InvalidId

from pymongo import AsyncMongoClient
from src.utils.settings import settings

client = AsyncMongoClient(settings.MONGO_URL)

db = client[settings.DB_NAME]


@tool
async def get_my_created_courses(user_id: str):
    """
    Get all courses created in by the authenticated Instructor.
    Returns course title, description, category, content and language.
    """

    if not user_id:
        return {"error": "User ID is required."}

    try:
        user_object_id = ObjectId(user_id)
    except (InvalidId, TypeError):
        return {"error": "Invalid user ID."}

    user = await db["users"].find_one({"_id": user_object_id}, {"courses": 1})

    if not user:
        return {"error": "User not found."}

    course_ids = user.get("courses", [])

    if not course_ids:
        return {"message": "You are not enrolled in any courses.", "courses": []}

    courses = (
        await db["courses"]
        .find(
            {"_id": {"$in": course_ids}},
            {
                "_id": 0,
                "title": 1,
                "description": 1,
                "subCategory": 1,
                "mainContent": 1,
                "language": 1,
            },
        )
        .to_list(length=None)
    )

    print("tool", courses)
    return {"total_courses": len(courses), "courses": courses}
