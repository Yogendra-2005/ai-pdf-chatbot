from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from ..services.study_service import generate_notes, generate_flashcards, generate_quiz

router = APIRouter()

class StudyRequest(BaseModel):
    document: str = "All Documents"

@router.post("/notes")
async def get_notes(request: StudyRequest):
    try:
        notes = generate_notes(request.document)
        return {"notes": notes}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/flashcards")
async def get_flashcards(request: StudyRequest):
    try:
        flashcards = generate_flashcards(request.document)
        return {"flashcards": flashcards}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/quiz")
async def get_quiz(request: StudyRequest):
    try:
        quiz = generate_quiz(request.document)
        return {"quiz": quiz}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
