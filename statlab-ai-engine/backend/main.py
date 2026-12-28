

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Literal

app = FastAPI(
    title="StatLab AI Engine",
    description="An AI platform for statistics, machine learning and data science.",
    version="0.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://nmohammad27.github.io",
        "http://localhost:5500",
        "http://127.0.0.1:5500"
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"]
)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=12000)

    mode: Literal[
        "general",
        "statistics",
        "machine-learning",
        "biostatistics",
        "data-science"
    ] = "statistics"

    language: Literal["en", "bn"] = "en"


@app.get("/")
def home():
    return {
        "name": "StatLab AI",
        "status": "running",
        "version": "0.1.0"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/api/chat")
def chat(request: ChatRequest):
    return {
        "status": "model_not_configured",
        "message": (
            "The backend is running, but the AI language "
            "model has not been connected yet."
        ),
        "mode": request.mode
    }
