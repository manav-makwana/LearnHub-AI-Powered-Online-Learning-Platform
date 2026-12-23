from datetime import datetime
from pydantic import BaseModel, Field

from src.utils.types import PyObjectId


class LectureModel(BaseModel):
    id: PyObjectId = Field(alias="_id")
    title: str
    lectureUrl: str
    duration: int
    order: int


class SectionModel(BaseModel):
    id: PyObjectId = Field(alias="_id")
    sectionTitle: str
    sectionOrder: int
    videos: list[LectureModel]


class CourseModel(BaseModel):
    id: PyObjectId = Field(alias="_id")

    title: str
    description: str
    created_by: str

    Oprice: int
    Dprice: int

    image: str
    category: str
    subCategory: str
    mainContent: str
    language: str
    previewVideo: str

    owner: PyObjectId
    reviews: list[PyObjectId] = []

    courseVideos: list[SectionModel] = []

    createdAt: datetime
    updatedAt: datetime

    __v: int = 0
