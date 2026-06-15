import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    DB_NAME = os.getenv("DB_NAME")
    DB_USER = os.getenv("DB_USER")
    DB_PASSWORD = os.getenv("DB_PASSWORD")
    DB_HOST = os.getenv("DB_HOST")
    DB_PORT = os.getenv("DB_PORT")
    FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")

    # 60db voice provider configuration (shared by TTS and STT).
    SIXTYDB_API_KEY = os.getenv("SIXTYDB_API_KEY")
    SIXTYDB_BASE_URL = os.getenv("SIXTYDB_BASE_URL", "https://api.60db.ai")
    # TTS
    SIXTYDB_VOICE_ID = os.getenv("SIXTYDB_VOICE_ID")
    SIXTYDB_OUTPUT_FORMAT = os.getenv("SIXTYDB_OUTPUT_FORMAT", "mp3")
    # STT ("auto" lets 60db detect the spoken language)
    SIXTYDB_STT_LANGUAGE = os.getenv("SIXTYDB_STT_LANGUAGE", "auto")