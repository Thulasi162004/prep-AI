from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

from app.features.aptitude.model import AssessmentStatus, Difficulty
from .model import CodingLanguage


class StartCodingAssessmentRequest(BaseModel):
    language: CodingLanguage


class CodingQuestionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    question_id: int
    title: str
    language: CodingLanguage
    difficulty: Difficulty
    description: str
    starter_code: str | None
    marks: int
    source_code: str | None = None


class CodingAssessmentResponse(BaseModel):
    assessment_id: int
    language: CodingLanguage
    duration: int
    status: AssessmentStatus
    started_at: datetime | None
    questions: list[CodingQuestionResponse]


class SaveCodeRequest(BaseModel):
    assessment_id: int
    coding_question_id: int
    language: CodingLanguage
    source_code: str = Field(min_length=1)


class RunCodeRequest(BaseModel):
    coding_question_id: int
    language: CodingLanguage
    source_code: str = Field(min_length=1)


class SubmitCodeRequest(SaveCodeRequest):
    pass


class SubmitCodingAssessmentRequest(BaseModel):
    assessment_id: int


class MessageResponse(BaseModel):
    message: str


class TestCaseRunResult(BaseModel):
    passed: bool
    input: str | None
    expected_output: str
    actual_output: str | None


class RunCodeResponse(BaseModel):
    status: str
    compilation_error: str | None = None
    runtime_error: str | None = None
    passed_test_cases: int
    total_test_cases: int
    test_cases: list[TestCaseRunResult]


class SubmitCodeResponse(BaseModel):
    assessment_id: int
    coding_question_id: int
    passed_test_cases: int
    total_test_cases: int
    obtained_marks: Decimal | float
    assessment_total_score: Decimal | float


class CodingResultQuestion(BaseModel):
    question_id: int
    title: str
    marks: int
    obtained_marks: Decimal | None
    passed_test_cases: int | None
    total_test_cases: int | None


class CodingResultResponse(BaseModel):
    assessment_id: int
    status: AssessmentStatus
    total_score: Decimal | None
    percentage: Decimal | None
    questions: list[CodingResultQuestion]


class CodingAssessmentHistoryItem(BaseModel):
    assessment_id: int
    language: CodingLanguage
    status: AssessmentStatus
    total_score: Decimal | None
    percentage: Decimal | None
    started_at: datetime | None
    ended_at: datetime | None
    created_at: datetime


class CodingAssessmentHistoryResponse(BaseModel):
    history: list[CodingAssessmentHistoryItem]
