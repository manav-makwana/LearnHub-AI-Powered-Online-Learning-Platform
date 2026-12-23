from bson import ObjectId
from pydantic import BeforeValidator
from typing import Annotated


def validate_object_id(value):
    if isinstance(value, ObjectId):
        return str(value)

    if isinstance(value, str) and ObjectId.is_valid(value):
        return value

    raise ValueError("Invalid ObjectId")


PyObjectId = Annotated[str, BeforeValidator(validate_object_id)]


def convert_objectid(data):
    if isinstance(data, ObjectId):
        return str(data)

    elif isinstance(data, dict):
        return {key: convert_objectid(value) for key, value in data.items()}

    elif isinstance(data, list):
        return [convert_objectid(item) for item in data]

    return data
