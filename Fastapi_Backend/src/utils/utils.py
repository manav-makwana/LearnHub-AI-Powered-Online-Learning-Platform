from fastapi import Request, HTTPException, status
from bson import ObjectId
from bson.errors import InvalidId
import jwt

from src.utils.settings import settings
from src.utils.database import get_db


async def isauthenticated(request: Request):

    token = request.cookies.get("accessToken")

    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Access token is missing"
        )

    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=["HS256"])

      

        user_id = payload.get("id")
        email = payload.get("email")
        role = payload.get("role")

        if not all([user_id, email, role]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token payload"
            )

    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Token expired"
        )

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token"
        )

    try:
        user_id = ObjectId(user_id)
    except (InvalidId, TypeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid user ID"
        )

    db = get_db(request)

    user = await db["users"].find_one({"_id": user_id})

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="User not found"
        )

    print(user)

    if user:
        user["_id"] = str(user["_id"])

    return user
