from faster_whisper import WhisperModel
from fastapi import HTTPException
from langchain_chroma import Chroma
from langchain_ollama import OllamaEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document
import chromadb
import requests
import tempfile
import os
from pymongo.asynchronous.database import AsyncDatabase

model = WhisperModel("base", device="cpu", compute_type="int8")


async def get_transcript(
    lecture_url: str, course_id: str, video_id: str, db: AsyncDatabase
):

    video_path = None

    transcripts_collection = db["transcripts"]

    try:
        with requests.get(lecture_url, stream=True, timeout=60) as response:

            response.raise_for_status()

            with tempfile.NamedTemporaryFile(suffix=".mp4", delete=False) as temp_file:

                video_path = temp_file.name

                for chunk in response.iter_content(chunk_size=1024 * 1024):
                    if chunk:
                        temp_file.write(chunk)

        if os.path.getsize(video_path) == 0:
            raise ValueError("Downloaded video is empty")

        print("Video downloaded successfully")

        segments, info = model.transcribe(video_path, beam_size=5)

        transcript = []

        for segment in segments:
            transcript.append(segment.text.strip())

        full_transcript = " ".join(transcript)

        print("Video transcription completed...")

        transcript_dict = {
            "course_id": course_id,
            "video_id": video_id,
            "transcript": full_transcript,
        }

        result = await transcripts_collection.insert_one(transcript_dict)

        if not result.inserted_id:
            raise HTTPException(status_code=500, detail="Failed to store transcript")

        print("successfully store transcript in db....")

        return full_transcript

    finally:
        if video_path and os.path.exists(video_path):
            os.remove(video_path)


def generate_documents(text: str, video_id: str, course_id: str, lecture_url: str):
    splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)

    chunks = splitter.split_text(text)

    all_documemts = [
        Document(
            page_content=chunk,
            metadata={
                "source": lecture_url,
                "chunk_id": i,
                "course_id": course_id,
                "video_id": video_id,
            },
        )
        for i, chunk in enumerate(chunks)
    ]

    print("video chunking and made documents completed....")

    return all_documemts


def load_documents_vectordb(documents: list):
    db_path = "./chroma_db"

    client = chromadb.PersistentClient(path=db_path)

    collection_name = "lectures"

    embeddings = OllamaEmbeddings(model="qwen3-embedding:4b")

    vector_store = Chroma(
        client=client, collection_name=collection_name, embedding_function=embeddings
    )

    batch_size = 8

    for i in range(0, len(documents), batch_size):
        batch = documents[i : i + batch_size]

        vector_store.add_documents(batch)

        print(
            f"Embedded {min(i + batch_size, len(documents))}"
            f" / {len(documents)} chunks"
        )

    print("Video embeddings completed!")


async def embed_course_videos(course_data: dict, db: AsyncDatabase):
    try:

        print("start background task")
        course_id = str(course_data["_id"])

        for section in course_data.get("courseVideos"):
            for video in section.get("videos", []):
                video_id = str(video.get("_id", ""))

                cloudfront_domain = "https://d135a7isassvsr.cloudfront.net"

                video_path = video.get("lectureUrl")

                lecture_url = (
                    f"{cloudfront_domain.rstrip('/')}/" f"{video_path.lstrip('/')}"
                )

                if not lecture_url:
                    continue

                # 1. Extract transcript from video

                print("start video transciption...")
                transcipt = await get_transcript(lecture_url, course_id, video_id, db)

                # 2. Split transcript into chunks

                print("start video chunking...")

                all_documents = generate_documents(
                    transcipt, video_id, course_id, lecture_url
                )

                # 3. Store chunks in ChromaDB
                print("start generate embedding and load in vector db...")
                load_documents_vectordb(all_documents)

                print(f"Embedding video: {video.get('title')} completed!")

        print(f"Course embedding completed: {course_id}")

    except Exception as error:
        print("Course embedding failed:", error)
