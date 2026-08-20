from datetime import datetime, timezone

import httpx
from fastapi import APIRouter, HTTPException

from app.ai.chat_service import ChatService
from app.core.config import settings
from app.models.chat import ChatRequest, ChatResponse, FeedbackRequest, FeedbackResponse


router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    history = [message.model_dump() for message in request.history]
    return ChatResponse(response=ChatService.chat(request.message, history))


@router.post("/feedback", response_model=FeedbackResponse)
async def feedback(request: FeedbackRequest):
    if not settings.FEEDBACK_SCRIPT_URL:
        raise HTTPException(503, "Feedback service is not configured")

    payload = {
        "feedback": request.feedback,
        "submitted_at": datetime.now(timezone.utc).isoformat(),
        "source": "Sudhanshu Resume AI",
        "notification_email": settings.FEEDBACK_NOTIFICATION_EMAIL or "",
    }
    try:
        async with httpx.AsyncClient(timeout=15, follow_redirects=True) as client:
            response = await client.post(settings.FEEDBACK_SCRIPT_URL, json=payload)
            response.raise_for_status()
    except httpx.HTTPError as error:
        raise HTTPException(502, "Could not submit feedback") from error

    return FeedbackResponse(message="Thank you. Your feedback was submitted.")
