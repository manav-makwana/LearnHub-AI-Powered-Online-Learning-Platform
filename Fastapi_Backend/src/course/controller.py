from bson import ObjectId
from fastapi import HTTPException, status
from pymongo.asynchronous.database import AsyncDatabase
from src.course.dtos import (
    Request_data_chatbot,
    Request_data_transcript,
    Request_data_studymaterial,
)
from src.graphs.video_chatbot_graph import chatbot
from langchain_core.messages import HumanMessage
from tasks import embed_course_task
from fastapi.responses import JSONResponse
from bson import ObjectId
from src.service.studymaterial_service import (
    generate_video_summary,
    generate_video_note,
)


async def indexcourse(course_id: str, db: AsyncDatabase):
    if not ObjectId.is_valid(course_id):
        return JSONResponse(
            status_code=400,
            content={
                "success": False,
                "message": "Invalid course ID",
            },
        )

    print(course_id)

    course = await db["courses"].find_one({"_id": ObjectId(course_id)})

    print(course)

    if not course:
        return JSONResponse(
            status_code=404,
            content={
                "success": False,
                "message": "Course not found",
            },
        )

    try:

        # Send job to Celery
        task = embed_course_task.delay(course_id)

        return JSONResponse(
            status_code=202,
            content={
                "success": True,
                "message": "Course embedding queued successfully",
                "task_id": task.id,
                "embeddingStatus": "pending",
            },
        )

    except Exception as error:

        return JSONResponse(
            status_code=500,
            content={
                "success": False,
                "message": "Failed to queue embedding job" + f"{error}",
            },
        )


async def videoquestion(body: Request_data_chatbot):
    config = {"configurable": {"thread_id": body.conversation_id}}

    response = chatbot.invoke(
        {
            "conversation_id": body.conversation_id,
            "course_id": body.course_id,
            "video_id": body.video_id,
            "messages": [HumanMessage(content=body.question)],
        },
        config=config,
    )

    ai_answer = response["messages"][-1].content

    print(ai_answer)

    return ai_answer


async def getvideotranscript(body: Request_data_transcript, db: AsyncDatabase):
    course_id = body.course_id
    video_id = body.video_id

    if not course_id or not video_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="courseid and video id required",
        )

    video_transcript = await db["transcripts"].find_one(
        {"course_id": course_id, "video_id": video_id}
    )

    print(video_transcript)

    if not video_transcript:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="video transcript is not found",
        )

    if video_transcript:
        video_transcript["_id"] = str(video_transcript["_id"])

    return video_transcript["transcript"]


async def getvideosummaru(body: Request_data_studymaterial, db: AsyncDatabase):
    course_id = body.course_id
    video_id = body.video_id

    if not course_id or not video_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="courseid and video id required",
        )

    print("step 1")

    summary_collection = db["summaries"]

    exist_summary = await summary_collection.find_one(
        {"course_id": course_id, "video_id": video_id}
    )

    if exist_summary:
        exist_summary["_id"] = str(exist_summary["_id"])
        return exist_summary["summary"]

    print("step 2")

    video_transcript = await db["transcripts"].find_one(
        {"course_id": course_id, "video_id": video_id}
    )

    print(video_transcript)

    if not video_transcript:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="video transcript is not found",
        )

    print("step 3")

    generated_summary = await generate_video_summary(video_transcript)

    print(generated_summary)

    if not generated_summary:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="failed to generate summary"
        )

    summary_dict = {
        "course_id": course_id,
        "video_id": video_id,
        "summary": generated_summary,
    }
    print("step 4")

    result = await summary_collection.insert_one(summary_dict)

    if not result.inserted_id:
        raise HTTPException(status_code=500, detail="Failed to store summary")

    return generated_summary


async def getvideonotes(body: Request_data_studymaterial, db: AsyncDatabase):
    course_id = body.course_id
    video_id = body.video_id

    if not course_id or not video_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="courseid and video id required",
        )

    print("step 1")

    note_collection = db["notes"]

    exist_note = await note_collection.find_one(
        {"course_id": course_id, "video_id": video_id}
    )

    if exist_note:
        exist_note["_id"] = str(exist_note["_id"])
        return exist_note["note"]

    print("step 2")

    video_transcript = await db["transcripts"].find_one(
        {"course_id": course_id, "video_id": video_id}
    )

    print(video_transcript)

    if not video_transcript:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="video transcript is not found",
        )
    print("step 3")
    generated_note = await generate_video_note(video_transcript)

    print(generated_note)

    if not generated_note:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="failed to generate note"
        )

    note_dict = {
        "course_id": course_id,
        "video_id": video_id,
        "note": generated_note,
    }

    print("step 4")

    result = await note_collection.insert_one(note_dict)

    if not result.inserted_id:
        raise HTTPException(status_code=500, detail="Failed to store note")

    return generated_note
