from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.features.auth.dependencies import get_current_user
from app.features.candidates.model import Candidate
from .schemas import (CodingAssessmentHistoryResponse, CodingAssessmentResponse, CodingResultResponse, MessageResponse, RunCodeRequest, RunCodeResponse, SaveCodeRequest, StartCodingAssessmentRequest, SubmitCodeRequest, SubmitCodeResponse, SubmitCodingAssessmentRequest)
from .service import coding_service

router = APIRouter(prefix="/coding", tags=["Coding"])


@router.post("/assessment/start", response_model=CodingAssessmentResponse, status_code=status.HTTP_201_CREATED)
async def start_assessment(data: StartCodingAssessmentRequest, current_user: Candidate = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await coding_service.start_assessment(db, current_user.id, data.language)


@router.get("/assessment/{assessment_id}", response_model=CodingAssessmentResponse)
async def get_assessment(assessment_id: int, current_user: Candidate = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await coding_service.get_assessment(db, current_user.id, assessment_id)


@router.post("/code/save", response_model=MessageResponse)
async def save_code(data: SaveCodeRequest, current_user: Candidate = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await coding_service.save_code(db, current_user.id, data.assessment_id, data.coding_question_id, data.language, data.source_code)


@router.post("/run", response_model=RunCodeResponse)
async def run_code(data: RunCodeRequest, current_user: Candidate = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await coding_service.run_code(db, data.coding_question_id, data.language, data.source_code)


@router.post("/submit", response_model=SubmitCodeResponse)
async def submit_solution(data: SubmitCodeRequest, current_user: Candidate = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await coding_service.submit_solution(db, current_user.id, data.assessment_id, data.coding_question_id, data.language, data.source_code)


@router.post("/assessment/submit", response_model=CodingResultResponse)
async def submit_assessment(data: SubmitCodingAssessmentRequest, current_user: Candidate = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await coding_service.submit_assessment(db, current_user.id, data.assessment_id)


@router.post("/abandon", response_model=MessageResponse)
async def abandon_assessment(data: SubmitCodingAssessmentRequest, current_user: Candidate = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    await coding_service.abandon_assessment(db, current_user.id, data.assessment_id)
    return {"message": "Assessment abandoned successfully."}


@router.get("/history", response_model=CodingAssessmentHistoryResponse)
async def get_history(current_user: Candidate = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await coding_service.get_history(db, current_user.id)


@router.get("/history/{assessment_id}", response_model=CodingResultResponse)
async def get_result(assessment_id: int, current_user: Candidate = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await coding_service.get_result(db, current_user.id, assessment_id)
