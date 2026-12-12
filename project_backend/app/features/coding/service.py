from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.aptitude.model import AssessmentStatus, Difficulty
from .evaluation_service import evaluation_service
from .model import CodingLanguage
from .repository import coding_repository


class CodingService:
    @staticmethod
    def _expired(assessment) -> bool:
        started_at = assessment.started_at or assessment.created_at
        return datetime.now(timezone.utc) >= started_at + timedelta(seconds=assessment.duration_seconds)

    @staticmethod
    def _question_response(submission) -> dict:
        question = submission.question
        return {"question_id": question.id, "title": question.title, "language": question.language, "difficulty": question.difficulty, "description": question.description, "starter_code": question.starter_code, "marks": question.marks, "source_code": submission.source_code}

    async def _owned_assessment(self, db: AsyncSession, candidate_id: int, assessment_id: int):
        assessment = await coding_repository.get_assessment(db, assessment_id)
        if assessment is None:
            raise HTTPException(status_code=404, detail="Coding assessment not found.")
        if assessment.candidate_id != candidate_id:
            raise HTTPException(status_code=403, detail="You are not allowed to access this assessment.")
        return assessment

    async def _ensure_active(self, db: AsyncSession, assessment) -> None:
        if assessment.status != AssessmentStatus.IN_PROGRESS:
            raise HTTPException(status_code=400, detail="Assessment is no longer active.")
        if self._expired(assessment):
            await self.complete_assessment(db, assessment)
            raise HTTPException(status_code=400, detail="Assessment time has expired and was submitted automatically.")

    async def _validate_language(self, db: AsyncSession, assessment_id: int, language: CodingLanguage) -> None:
        detail = await coding_repository.get_detail(db, assessment_id)
        if detail is None or detail.selected_language != language:
            raise HTTPException(status_code=400, detail="Language must match the language selected for this assessment.")

    async def start_assessment(self, db: AsyncSession, candidate_id: int, language: CodingLanguage) -> dict:
        selected = []
        for difficulty in (Difficulty.EASY, Difficulty.MEDIUM, Difficulty.HARD):
            questions = await coding_repository.get_random_questions(db, language, difficulty, 2)
            if len(questions) != 2:
                raise HTTPException(status_code=400, detail=f"At least 2 {difficulty.value} questions are required for {language.value}.")
            selected.extend(questions)
        assessment = await coding_repository.create_assessment(db, candidate_id, language)
        await coding_repository.assign_questions(db, assessment.id, language, selected)
        submissions = await coding_repository.get_submissions(db, assessment.id)
        return {"assessment_id": assessment.id, "language": language, "duration": assessment.duration_seconds, "status": assessment.status, "started_at": assessment.started_at, "questions": [self._question_response(item) for item in submissions]}

    async def get_assessment(self, db: AsyncSession, candidate_id: int, assessment_id: int) -> dict:
        assessment = await self._owned_assessment(db, candidate_id, assessment_id)
        if assessment.status == AssessmentStatus.IN_PROGRESS and self._expired(assessment):
            await self.complete_assessment(db, assessment)
        detail = await coding_repository.get_detail(db, assessment_id)
        submissions = await coding_repository.get_submissions(db, assessment_id)
        return {"assessment_id": assessment.id, "language": detail.selected_language, "duration": assessment.duration_seconds, "status": assessment.status, "started_at": assessment.started_at, "questions": [self._question_response(item) for item in submissions]}

    async def save_code(self, db: AsyncSession, candidate_id: int, assessment_id: int, question_id: int, language: CodingLanguage, source_code: str) -> dict:
        assessment = await self._owned_assessment(db, candidate_id, assessment_id)
        await self._ensure_active(db, assessment)
        await self._validate_language(db, assessment_id, language)
        submission = await coding_repository.get_submission(db, assessment_id, question_id)
        if submission is None:
            raise HTTPException(status_code=404, detail="Question does not belong to this assessment.")
        await coding_repository.save_source(db, submission, source_code, language)
        return {"message": "Code saved successfully."}

    async def run_code(self, db: AsyncSession, question_id: int, language: CodingLanguage, source_code: str) -> dict:
        question = await coding_repository.get_question(db, question_id)
        if question is None:
            raise HTTPException(status_code=404, detail="Coding question not found.")
        if question.language != language:
            raise HTTPException(status_code=400, detail="Language does not match this question.")
        test_cases = await coding_repository.get_test_cases(db, question_id, public_only=True)
        result = await evaluation_service.evaluate(language=language, source_code=source_code, starter_code=question.starter_code, test_cases=test_cases,)
        return {"status": result["status"], "compilation_error": result["compilation_error"], "runtime_error": result["runtime_error"], "passed_test_cases": result["passed"], "total_test_cases": result["total"], "test_cases": result["results"]}

    async def submit_solution(self, db: AsyncSession, candidate_id: int, assessment_id: int, question_id: int, language: CodingLanguage, source_code: str) -> dict:
        assessment = await self._owned_assessment(db, candidate_id, assessment_id)
        await self._ensure_active(db, assessment)
        await self._validate_language(db, assessment_id, language)
        submission = await coding_repository.get_submission(db, assessment_id, question_id)
        if submission is None:
            raise HTTPException(status_code=404, detail="Question does not belong to this assessment.")
        test_cases = await coding_repository.get_test_cases(db, question_id)
        result = await evaluation_service.evaluate( language=language, source_code=source_code, starter_code=submission.question.starter_code, test_cases=test_cases,)
        total, passed = result["total"], result["passed"]
        marks = round(submission.question.marks * passed / total, 2) if total else 0
        await coding_repository.save_evaluation(db, submission, source_code, language, passed, total, marks)
        await coding_repository.update_assessment_score(db, assessment)
        await db.refresh(assessment)
        return {"assessment_id": assessment.id, "coding_question_id": question_id, "passed_test_cases": passed, "total_test_cases": total, "obtained_marks": marks, "assessment_total_score": assessment.total_score or 0}

    async def submit_assessment(self, db: AsyncSession, candidate_id: int, assessment_id: int) -> dict:
        """Finalize the session using the latest saved code for every question."""
        assessment = await self._owned_assessment(db, candidate_id, assessment_id)
        await self._ensure_active(db, assessment)
        await self.complete_assessment(db, assessment)
        return await self.get_result(db, candidate_id, assessment_id)

    async def complete_assessment(self, db: AsyncSession, assessment) -> None:
        # At timeout, evaluate the most recently saved code for every assigned
        # question. Unsaved questions remain at zero.
        submissions = await coding_repository.get_submissions(db, assessment.id)
        for submission in submissions:
            if submission.source_code:
                tests = await coding_repository.get_test_cases(db, submission.coding_question_id)
                result = await evaluation_service.evaluate( language=submission.language, source_code=submission.source_code, starter_code=submission.question.starter_code, test_cases=tests,)
                total, passed = result["total"], result["passed"]
                marks = round(submission.question.marks * passed / total, 2) if total else 0
                submission.passed_test_cases, submission.total_test_cases, submission.obtained_marks = passed, total, marks
            else:
                tests = await coding_repository.get_test_cases(db, submission.coding_question_id)
                submission.passed_test_cases, submission.total_test_cases, submission.obtained_marks = 0, len(tests), 0
        await coding_repository.update_assessment_score(db, assessment, complete=True)

    async def auto_submit_expired_assessments(self, db: AsyncSession) -> None:
        for assessment in await coding_repository.get_in_progress(db):
            if self._expired(assessment):
                await self.complete_assessment(db, assessment)

    async def abandon_assessment(
        self, db: AsyncSession, candidate_id: int, assessment_id: int
    ) -> None:
        assessment = await self._owned_assessment(db, candidate_id, assessment_id)
        await self._ensure_active(db, assessment)
        await coding_repository.abandon(db, assessment)

    async def get_history(self, db: AsyncSession, candidate_id: int) -> dict:
        history = await coding_repository.get_history(db, candidate_id)
        return {
            "history": [
                {
                    "assessment_id": assessment.id,
                    "language": detail.selected_language,
                    "status": assessment.status,
                    "total_score": assessment.total_score,
                    "percentage": assessment.percentage,
                    "started_at": assessment.started_at,
                    "ended_at": assessment.ended_at,
                    "created_at": assessment.created_at,
                }
                for assessment, detail in history
            ]
        }

    async def get_result(self, db: AsyncSession, candidate_id: int, assessment_id: int) -> dict:
        assessment = await self._owned_assessment(db, candidate_id, assessment_id)
        if assessment.status == AssessmentStatus.IN_PROGRESS:
            if self._expired(assessment):
                await self.complete_assessment(db, assessment)
            else:
                raise HTTPException(status_code=400, detail="Result is available after the assessment is completed.")
        submissions = await coding_repository.get_submissions(db, assessment_id)
        return {"assessment_id": assessment.id, "status": assessment.status, "total_score": assessment.total_score, "percentage": assessment.percentage, "questions": [{"question_id": item.question.id, "title": item.question.title, "marks": item.question.marks, "obtained_marks": item.obtained_marks, "passed_test_cases": item.passed_test_cases, "total_test_cases": item.total_test_cases} for item in submissions]}


coding_service = CodingService()
