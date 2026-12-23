from pydantic import BaseModel


class Request_data_chatbot(BaseModel):
    question: str
    conversation_id: str


class Request_data_chatbotvideo(BaseModel):
    question: str
    course_id: str
    video_id: str
    conversation_id: str
