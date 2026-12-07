from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pymongo import AsyncMongoClient
from contextlib import asynccontextmanager

from src.utils.settings import settings
from src.course.routes import courses_router


@asynccontextmanager
async def lifespan(app: FastAPI):

    client = AsyncMongoClient(settings.MONGO_URL)

    # Check MongoDB connection
    await client.admin.command("ping")

    # Store client and database
    app.state.mongo_client = client
    app.state.db = client[settings.DB_NAME]

    print("MongoDB connected successfully")

    try:
        yield

    finally:
        await client.close()
        print("MongoDB connection closed")


app = FastAPI(lifespan=lifespan)


origins = [
    "http://localhost:8000",
    "http://localhost:5173",
]


app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(courses_router)
