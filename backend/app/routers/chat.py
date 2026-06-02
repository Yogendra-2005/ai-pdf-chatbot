from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from ..services.chat_service import generate_answer

router = APIRouter()

class ChatRequest(BaseModel):
    query: str
    session_id: str = "default"
    document: str = "All Documents"

@router.post("/")
async def chat_with_pdf(request: ChatRequest):
    try:
        answer, sources = generate_answer(request.query, request.document)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating answer: {str(e)}")
    
    return {
        "answer": answer,
        "sources": sources
    }
