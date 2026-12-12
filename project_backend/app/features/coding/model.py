import enum

from sqlalchemy import Boolean, Enum, ForeignKey, Integer, Numeric, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.features.aptitude.model import Assessment, Difficulty


class CodingLanguage(str, enum.Enum):
    JAVA = "JAVA"
    PYTHON = "PYTHON"
    C = "C"
    CPP = "CPP"


class CodingAssessmentDetail(Base):
    __tablename__ = "coding_assessment_details"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    assessment_id: Mapped[int] = mapped_column(ForeignKey("assessments.id"), unique=True, nullable=False)
    selected_language: Mapped[CodingLanguage] = mapped_column(Enum(CodingLanguage, name="codinglanguage"), nullable=False)
    assessment: Mapped["Assessment"] = relationship()


class CodingQuestion(Base):
    __tablename__ = "coding_questions"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    language: Mapped[CodingLanguage] = mapped_column(Enum(CodingLanguage, name="codinglanguage"), nullable=False)
    difficulty: Mapped[Difficulty] = mapped_column(Enum(Difficulty, name="difficulty"), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    starter_code: Mapped[str | None] = mapped_column(Text)
    marks: Mapped[int] = mapped_column(Integer, nullable=False)
    test_cases: Mapped[list["CodingTestCase"]] = relationship(back_populates="question", cascade="all, delete-orphan")


class CodingTestCase(Base):
    __tablename__ = "coding_test_cases"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    coding_question_id: Mapped[int] = mapped_column(ForeignKey("coding_questions.id"), nullable=False)
    input: Mapped[str | None] = mapped_column(Text)
    expected_output: Mapped[str] = mapped_column(Text, nullable=False)
    is_hidden: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    question: Mapped["CodingQuestion"] = relationship(back_populates="test_cases")


class CodingSubmission(Base):
    __tablename__ = "coding_submissions"
    __table_args__ = (UniqueConstraint("assessment_id", "coding_question_id", name="uq_coding_submission_question"),)

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    assessment_id: Mapped[int] = mapped_column(ForeignKey("assessments.id"), nullable=False)
    coding_question_id: Mapped[int] = mapped_column(ForeignKey("coding_questions.id"), nullable=False)
    source_code: Mapped[str | None] = mapped_column(Text)
    language: Mapped[CodingLanguage] = mapped_column(Enum(CodingLanguage, name="codinglanguage"), nullable=False)
    obtained_marks: Mapped[float | None] = mapped_column(Numeric(7, 2))
    passed_test_cases: Mapped[int | None] = mapped_column(Integer)
    total_test_cases: Mapped[int | None] = mapped_column(Integer)
    assessment: Mapped["Assessment"] = relationship()
    question: Mapped["CodingQuestion"] = relationship()
