from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import pdf, chat, study
import os
from pathlib import Path
from pydantic import BaseModel
from dotenv import load_dotenv

# Always load from backend/.env (2 levels up from app/main.py)
_ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=_ENV_PATH, override=True)

app = FastAPI(title="AI PDF Chatbot API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(pdf.router, prefix="/api/pdf", tags=["PDF"])
app.include_router(chat.router, prefix="/api/chat", tags=["Chat"])
app.include_router(study.router, prefix="/api/study", tags=["Study"])

@app.get("/")
def read_root():
    return {"message": "Welcome to the AI PDF Chatbot API"}


class SettingsUpdate(BaseModel):
    groq_api_key: str


@app.get("/api/settings")
def get_settings():
    key = os.getenv("GROQ_API_KEY", "")
    is_set = bool(key and key != "your_groq_api_key_here")
    masked_key = ""
    if is_set:
        masked_key = key[:8] + "..." + key[-4:] if len(key) > 12 else "Set"
    return {"groq_api_key_set": is_set, "groq_api_key": masked_key}


@app.post("/api/settings")
def update_settings(settings: SettingsUpdate):
    # Write to backend/.env (same dir as this file's parent)
    env_path = _ENV_PATH
    os.environ["GROQ_API_KEY"] = settings.groq_api_key
    try:
        lines = []
        key_found = False
        if env_path.exists():
            with open(env_path, "r") as f:
                lines = f.readlines()
            for i, line in enumerate(lines):
                if line.strip().startswith("GROQ_API_KEY="):
                    lines[i] = f"GROQ_API_KEY={settings.groq_api_key}\n"
                    key_found = True
                    break
        if not key_found:
            lines.append(f"GROQ_API_KEY={settings.groq_api_key}\n")
        with open(env_path, "w") as f:
            f.writelines(lines)
        load_dotenv(dotenv_path=env_path, override=True)
    except Exception as e:
        return {"status": "error", "message": f"Saved in memory but failed to write to .env: {str(e)}"}
    return {"status": "success", "message": "Groq API key updated successfully"}
