from datetime import datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.features.aptitude.model import Assessment, AssessmentStatus, AssessmentType, Difficulty
from .model import CodingAssessmentDetail, CodingLanguage, CodingQuestion, CodingSubmission, CodingTestCase


class CodingRepository:
    async def get_random_questions(self, db: AsyncSession, language: CodingLanguage, difficulty: Difficulty, limit: int) -> list[CodingQuestion]:
        result = await db.execute(select(CodingQuestion).where(CodingQuestion.language == language, CodingQuestion.difficulty == difficulty).order_by(func.random()).limit(limit))
        return list(result.scalars())

    async def create_assessment(self, db: AsyncSession, candidate_id: int, language: CodingLanguage) -> Assessment:
        assessment = Assessment(candidate_id=candidate_id, assessment_type=AssessmentType.CODING, status=AssessmentStatus.IN_PROGRESS, duration_seconds=3600, started_at=datetime.now(timezone.utc))
        db.add(assessment)
        await db.flush()
        db.add(CodingAssessmentDetail(assessment_id=assessment.id, selected_language=language))
        await db.flush()
        return assessment

    async def assign_questions(self, db: AsyncSession, assessment_id: int, language: CodingLanguage, questions: list[CodingQuestion]) -> None:
        db.add_all(CodingSubmission(assessment_id=assessment_id, coding_question_id=q.id, language=language) for q in questions)
        await db.commit()

    async def get_assessment(self, db: AsyncSession, assessment_id: int) -> Assessment | None:
        result = await db.execute(select(Assessment).where(Assessment.id == assessment_id, Assessment.assessment_type == AssessmentType.CODING))
        return result.scalar_one_or_none()

    async def get_detail(self, db: AsyncSession, assessment_id: int) -> CodingAssessmentDetail | None:
        result = await db.execute(select(CodingAssessmentDetail).where(CodingAssessmentDetail.assessment_id == assessment_id))
        return result.scalar_one_or_none()

    async def get_submissions(self, db: AsyncSession, assessment_id: int) -> list[CodingSubmission]:
        result = await db.execute(select(CodingSubmission).options(joinedload(CodingSubmission.question)).where(CodingSubmission.assessment_id == assessment_id).order_by(CodingSubmission.id))
        return list(result.scalars())

    async def get_submission(self, db: AsyncSession, assessment_id: int, question_id: int) -> CodingSubmission | None:
        result = await db.execute(select(CodingSubmission).options(joinedload(CodingSubmission.question)).where(CodingSubmission.assessment_id == assessment_id, CodingSubmission.coding_question_id == question_id))
        return result.scalar_one_or_none()

    async def get_question(self, db: AsyncSession, question_id: int) -> CodingQuestion | None:
        result = await db.execute(select(CodingQuestion).where(CodingQuestion.id == question_id))
        return result.scalar_one_or_none()

    async def get_test_cases(self, db: AsyncSession, question_id: int, public_only: bool = False) -> list[CodingTestCase]:
        statement = select(CodingTestCase).where(CodingTestCase.coding_question_id == question_id).order_by(CodingTestCase.id)
        if public_only:
            statement = statement.where(CodingTestCase.is_hidden.is_(False))
        result = await db.execute(statement)
        return list(result.scalars())

    async def save_source(self, db: AsyncSession, submission: CodingSubmission, source_code: str, language: CodingLanguage) -> None:
        submission.source_code = source_code
        submission.language = language
        await db.commit()

    async def save_evaluation(self, db: AsyncSession, submission: CodingSubmission, source_code: str, language: CodingLanguage, passed: int, total: int, marks: float) -> None:
        submission.source_code, submission.language = source_code, language
        submission.passed_test_cases, submission.total_test_cases, submission.obtained_marks = passed, total, marks
        await db.commit()

    async def update_assessment_score(self, db: AsyncSession, assessment: Assessment, complete: bool = False) -> None:
        submissions = await self.get_submissions(db, assessment.id)
        earned = sum(float(item.obtained_marks or 0) for item in submissions)
        available = sum(item.question.marks for item in submissions)
        assessment.total_score = earned
        assessment.percentage = (earned / available * 100) if available else 0
        if complete:
            assessment.status, assessment.ended_at = AssessmentStatus.COMPLETED, datetime.now(timezone.utc)
        await db.commit()

    async def get_in_progress(self, db: AsyncSession) -> list[Assessment]:
        result = await db.execute(select(Assessment).where(Assessment.assessment_type == AssessmentType.CODING, Assessment.status == AssessmentStatus.IN_PROGRESS))
        return list(result.scalars())

    async def abandon(self, db: AsyncSession, assessment: Assessment) -> None:
        assessment.status = AssessmentStatus.ABANDONED
        assessment.ended_at = datetime.now(timezone.utc)
        await db.commit()

    async def get_history(
        self, db: AsyncSession, candidate_id: int
    ) -> list[tuple[Assessment, CodingAssessmentDetail | None]]:
        result = await db.execute(
            select(Assessment, CodingAssessmentDetail)
            .outerjoin(
                CodingAssessmentDetail,
                CodingAssessmentDetail.assessment_id == Assessment.id,
            )
            .where(
                Assessment.candidate_id == candidate_id,
                Assessment.assessment_type == AssessmentType.CODING,
            )
            .order_by(Assessment.created_at.desc())
        )
        return list(result.all())


coding_repository = CodingRepository()
