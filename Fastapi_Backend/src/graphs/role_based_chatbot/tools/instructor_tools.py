from langchain_core.tools import tool
from bson import ObjectId
from bson.errors import InvalidId

from pymongo import AsyncMongoClient
from src.utils.settings import settings
from src.utils.types import convert_objectid
import httpx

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
        return {"message": "You are not created  any courses.", "courses": []}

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


from bson import ObjectId
from bson.errors import InvalidId
from langchain_core.tools import tool


@tool
async def get_all_created_courses_reviews(user_id: str):
    """
    Get all reviews for courses created by the authenticated instructor.
    Returns review details, reviewer details, and course details.
    """

    if not user_id:
        return {"error": "User ID is required."}

    try:
        user_object_id = ObjectId(user_id)
    except (InvalidId, TypeError):
        return {"error": "Invalid user ID."}

    try:
        user = await db["users"].find_one({"_id": user_object_id}, {"courses": 1})

        if not user:
            return {"error": "User not found."}

        course_ids = user.get("courses", [])

        if not course_ids:
            return {
                "message": "You have not created any courses.",
                "total_reviews": 0,
                "reviews": [],
            }

        pipeline = [
            {"$match": {"course_id": {"$in": course_ids}}},
            {
                "$lookup": {
                    "from": "users",
                    "localField": "author",
                    "foreignField": "_id",
                    "as": "reviewer",
                }
            },
            {"$unwind": {"path": "$reviewer", "preserveNullAndEmptyArrays": True}},
            {
                "$lookup": {
                    "from": "courses",
                    "localField": "course_id",
                    "foreignField": "_id",
                    "as": "course",
                }
            },
            {"$unwind": {"path": "$course", "preserveNullAndEmptyArrays": True}},
            {
                "$project": {
                    "_id": 0,
                    "rating": 1,
                    "review": 1,
                    "createdAt": 1,
                    "reviewer": {
                        "name": "$reviewer.username",
                        "email": "$reviewer.email",
                    },
                    "course": {
                        "title": "$course.title",
                        "description": "$course.description",
                    },
                }
            },
            {"$sort": {"createdAt": -1}},
        ]

        cursor = await db["reviews"].aggregate(pipeline)
        data = await cursor.to_list(length=50)

        result = convert_objectid(data)

        return {"total_reviews": len(result), "reviews": result}

    except Exception as e:
        return {"error": f"Failed to retrieve course reviews: {str(e)}"}
