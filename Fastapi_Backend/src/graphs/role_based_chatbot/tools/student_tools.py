from langchain_core.tools import tool
from bson import ObjectId
from bson.errors import InvalidId
from pymongo import AsyncMongoClient
from src.utils.settings import settings

client = AsyncMongoClient(settings.MONGO_URL)

db = client[settings.DB_NAME]


@tool
async def get_my_courses(user_id: str):
    """
    Get all courses enrolled in by the authenticated student.
    Returns course title, description, category, content and language.
    """

    if not user_id:
        return {"error": "User ID is required."}

    try:
        user_object_id = ObjectId(user_id)
    except (InvalidId, TypeError):
        return {"error": "Invalid user ID."}

    user = await db["users"].find_one({"_id": user_object_id}, {"ownCourses": 1})

    if not user:
        return {"error": "User not found."}

    course_ids = user.get("ownCourses", [])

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

    return {"total_courses": len(courses), "courses": courses}


@tool
async def get_course_progress(user_id: str):
    """
    Get all courses progress by the authenticated student.
    saw only course title,description,maincontent,percenage,complatevideos
    not saw any created and updated date
    """

    if not user_id:
        return {"error": "User ID is required."}

    try:
        user_object_id = ObjectId(user_id)
    except (InvalidId, TypeError):
        return {"error": "Invalid user ID."}

    try:

        pipeline = [
            {"$match": {"userId": user_object_id}},
            {
                "$lookup": {
                    "from": "courses",
                    "localField": "courseId",
                    "foreignField": "_id",
                    "as": "course_info",
                }
            },
            {"$unwind": "$course_info"},
            {
                "$set": {
                    "_id": {"$toString": "$_id"},
                    "userId": {"$toString": "$userId"},
                    "courseId": {"$toString": "$courseId"},
                    "course_title": "$course_info.title",
                    "description": "$course_info.description",
                    "mainContent": "$course_info.mainContent",
                    "completed_videos": {
                        "$size": {"$ifNull": ["$completedVideos", []]}
                    },
                }
            },
            {"$unset": ["course_info", "completedVideos"]},
        ]

        cursor = await db["courseprogresses"].aggregate(pipeline)
        result = await cursor.to_list(length=None)

        print(result)
        return {"total_courses": len(result), "course_progresses": result}

    except Exception as e:
        return {"error": f"Failed to retrieve progress: {str(e)}"}
