from langchain_core.tools import tool
from pymongo import AsyncMongoClient
from src.utils.settings import settings

client = AsyncMongoClient(settings.MONGO_URL)
db = client[settings.DB_NAME]


@tool
async def get_all_users(user_id: str):
    """
    Get all user details available on the platform.
    """

    try:
        cursor = db["users"].find(
            {},
            {
                "_id": 0,
                "username": 1,
                "email": 1,
                "role": 1,
                "fullname": 1,
                "createdAt": 1,
            },
        )

        users = await cursor.to_list(length=None)

        if not users:
            return {"message": "Users not found."}

        return {"total_users": len(users), "users": users}

    except Exception as e:
        return {"error": f"Failed to retrieve users: {str(e)}"}


@tool
async def get_user_detail(username: str):
    """
    Get provided username all over detail.
    """

    try:
        user = await db["users"].find_one(
            {"username": username},
            {"_id": 0, "courses": 0, "ownCourses": 0},
        )

        if not user:
            return {"message": "Users not found."}

        return {"users": user}

    except Exception as e:
        return {"error": f"Failed to retrieve users: {str(e)}"}


@tool
async def get_all_courses(user_id: str):
    """
    Get all courses details available on the platform.
    """

    try:
        cursor = db["courses"].find(
            {},
            {
                "_id": 0,
                "title": 1,
                "description": 1,
                "created_by": 1,
                "Oprice": 1,
                "Dprice": 1,
                "category": 1,
                "subCategory": 1,
                "mainContent": 1,
                "language": 1,
            },
        )

        courses = await cursor.to_list(length=None)

        if not courses:
            return {"message": "courses not found."}

        return {"total_courses": len(courses), "users": courses}

    except Exception as e:
        return {"error": f"Failed to retrieve users: {str(e)}"}
