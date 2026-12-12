from fastapi import (
    HTTPException,
    UploadFile,
    status,
)

from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.file_validation import validate_file
from app.core.s3 import (
    upload_file,
    generate_presigned_url,
    delete_file,
)

from app.features.auth.auth import create_access_token

from app.features.auth.schemas import (
    LoginRequest,
    ResumeResponse,
    TokenResponse,
)

from app.features.auth.security import (
    hash_password,
    verify_password,
)

from app.features.candidates.model import Candidate
from app.features.candidates.repository import candidate_repository
from app.features.candidates.schemas import CandidateUpdate

from app.features.aptitude.model import (
    Assessment,
    AssessmentAptitudeQuestion,
)


class AuthService:

    # =========================================================
    # SIGNUP
    # =========================================================

    async def signup(
        self,
        db: AsyncSession,
        full_name: str,
        email: str,
        phone: str,
        password: str,
        resume: UploadFile,
    ) -> Candidate:

        # Check if email already exists
        existing = await candidate_repository.get_by_email(
            db,
            email,
        )

        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email already registered",
            )

        # Check if phone already exists
        if phone:
            existing_phone = await candidate_repository.get_by_phone(
                db,
                phone,
            )

            if existing_phone:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Phone number already registered",
                )

        # Validate uploaded resume
        validate_file(
            file=resume,
            allowed_types={"application/pdf"},
            max_size_mb=5,
        )

        # Upload resume to S3
        resume_s3_key = await upload_file(
            file=resume,
            folder="resumes",
        )

        # Hash password
        password_hash = hash_password(password)

        # Create candidate
        return await candidate_repository.create(
            db=db,
            full_name=full_name,
            email=email,
            phone=phone,
            password_hash=password_hash,
            resume_s3_key=resume_s3_key,
        )

    # =========================================================
    # LOGIN
    # =========================================================

    async def login(
        self,
        db: AsyncSession,
        data: LoginRequest,
    ) -> TokenResponse:

        candidate = await candidate_repository.get_by_email(
            db,
            data.email,
        )

        if not candidate:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
            )

        if not verify_password(
            data.password,
            candidate.password_hash,
        ):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
            )

        access_token = create_access_token(
            {
                "sub": str(candidate.id),
                "email": candidate.email,
            }
        )

        return TokenResponse(
            access_token=access_token,
        )

    # =========================================================
    # UPDATE PROFILE
    # =========================================================

    async def update_profile(
        self,
        db: AsyncSession,
        candidate: Candidate,
        full_name: str | None,
        phone: str | None,
        resume: UploadFile | None,
    ) -> Candidate:

        # Check if phone number is being changed
        if phone and phone != candidate.phone:

            existing_phone = await candidate_repository.get_by_phone(
                db,
                phone,
            )

            if existing_phone:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Phone number already registered",
                )

        # Keep existing resume by default
        resume_s3_key = candidate.resume_s3_key

        # Upload new resume if provided
        if resume is not None:

            validate_file(
                file=resume,
                allowed_types={"application/pdf"},
                max_size_mb=5,
            )

            resume_s3_key = await upload_file(
                file=resume,
                folder="resumes",
            )

        data = CandidateUpdate(
            full_name=full_name,
            phone=phone,
        )

        return await candidate_repository.update(
            db=db,
            candidate=candidate,
            data=data,
            resume_s3_key=resume_s3_key,
        )

    # =========================================================
    # DELETE PROFILE
    # DELETE /auth/profile
    # =========================================================

    async def delete_profile(
        self,
        db: AsyncSession,
        candidate: Candidate,
    ) -> None:

        # -----------------------------------------------------
        # 1. DELETE RESUME FROM S3
        # -----------------------------------------------------

        if candidate.resume_s3_key:
            delete_file(
                candidate.resume_s3_key
            )

        # -----------------------------------------------------
        # 2. GET ALL ASSESSMENT IDS
        # -----------------------------------------------------

        assessment_result = await db.execute(
            select(Assessment.id).where(
                Assessment.candidate_id == candidate.id
            )
        )

        assessment_ids = list(
            assessment_result.scalars().all()
        )

        # -----------------------------------------------------
        # 3. DELETE ASSESSMENT QUESTION RECORDS
        #
        # assessment_aptitude_questions references
        # assessments, so these must be deleted first.
        # -----------------------------------------------------

        if assessment_ids:

            await db.execute(
                delete(
                    AssessmentAptitudeQuestion
                ).where(
                    AssessmentAptitudeQuestion.assessment_id.in_(
                        assessment_ids
                    )
                )
            )

        # -----------------------------------------------------
        # 4. DELETE ASSESSMENTS
        # -----------------------------------------------------

        if assessment_ids:

            await db.execute(
                delete(
                    Assessment
                ).where(
                    Assessment.id.in_(
                        assessment_ids
                    )
                )
            )

        # -----------------------------------------------------
        # 5. DELETE CANDIDATE
        # -----------------------------------------------------

        await candidate_repository.delete(
            db=db,
            candidate=candidate,
        )

    # =========================================================
    # GET RESUME
    # =========================================================

    async def get_resume(
        self,
        candidate: Candidate,
    ) -> ResumeResponse:

        if not candidate.resume_s3_key:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Resume not found",
            )

        resume_url = generate_presigned_url(
            candidate.resume_s3_key,
        )

        return ResumeResponse(
            resume_url=resume_url,
        )


# =============================================================
# AUTH SERVICE INSTANCE
# =============================================================

auth_service = AuthService()