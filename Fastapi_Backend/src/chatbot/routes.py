from fastapi import APIRouter, Depends, Request
from src.chatbot.controller import (
    chatbotask,
    videoquestion,
)
from src.chatbot.dtos import Request_data_chatbotvideo, Request_data_chatbot
from src.utils.utils import isauthenticated

chatbot_router = APIRouter(prefix="/chatbot")


@chatbot_router.post("/ask")
async def chatbot_ask(
    body: Request_data_chatbot,
    request: Request,
    user=(Depends(isauthenticated)),
):

    print(body)
    chatbot = request.app.state.chatbot
    return await chatbotask(body, user, chatbot)


@chatbot_router.post("/video/ask")
async def video_question(
    body: Request_data_chatbotvideo,
    user=Depends(isauthenticated),
):
    print(body)
    return await videoquestion(body)
