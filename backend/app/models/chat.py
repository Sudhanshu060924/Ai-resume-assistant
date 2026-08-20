from typing import Literal

from pydantic import BaseModel, Field


class PromptMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    history: list[PromptMessage] = Field(default_factory=list, max_length=40)


class ChatResponse(BaseModel):
    response: str


class FeedbackRequest(BaseModel):
    feedback: str = Field(min_length=10, max_length=4000)


class FeedbackResponse(BaseModel):
    message: str
