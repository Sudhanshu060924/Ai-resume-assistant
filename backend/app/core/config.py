from dotenv import load_dotenv
import os
from pathlib import Path

load_dotenv(Path(__file__).resolve().parents[2] / ".env")

class Settings:
    GROQ_API_KEY = os.getenv("GROQ_API_KEY")
    MODEL = os.getenv("MODEL", "llama-3.3-70b-versatile")
    FEEDBACK_SCRIPT_URL = os.getenv("FEEDBACK_SCRIPT_URL")
    FEEDBACK_NOTIFICATION_EMAIL = os.getenv("FEEDBACK_NOTIFICATION_EMAIL")
settings = Settings()
