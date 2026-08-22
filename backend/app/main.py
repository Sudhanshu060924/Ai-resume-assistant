from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.chat import router as chat_router
from app.api.health import router as health_router
import os

frontend_url = os.getenv(
    "FRONTEND_URL",
    "http://localhost:5173",
)
app = FastAPI(title="Resume AI")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[ frontend_url,"http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(
    health_router,
    prefix="/health",
    tags=["Health"]
)

app.include_router(
    chat_router,
    prefix="/api",
    tags=["Chat"]
)
