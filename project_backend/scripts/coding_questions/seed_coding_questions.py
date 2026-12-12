"""Load the 120 coding-question JSON files into PostgreSQL.

Place the JSON files in this directory (or its language subdirectories) and run:
    python scripts/coding_questions/seed_coding_questions.py
"""
import asyncio
import json
import sys
from collections import Counter
from pathlib import Path

from dotenv import load_dotenv

PROJECT_ROOT = Path(__file__).resolve().parents[2]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))
load_dotenv(PROJECT_ROOT / ".env")

from sqlalchemy import select

from app.core.database import AsyncSessionLocal
from app.features.aptitude.model import Difficulty
from app.features.coding.model import CodingLanguage, CodingQuestion, CodingTestCase


BASE_DIR = Path(__file__).parent
REQUIRED_PER_GROUP = 10


def read_question_files() -> list[dict]:
    records: list[dict] = []
    for path in sorted(BASE_DIR.rglob("*.json")):
        payload = json.loads(path.read_text(encoding="utf-8"))
        records.extend(payload if isinstance(payload, list) else [payload])
    if not records:
        raise FileNotFoundError(f"No JSON question files found under {BASE_DIR}.")
    return records


def validate_question(raw: dict, position: int) -> dict:
    required = {"title", "language", "difficulty", "description", "starter_code", "marks", "test_cases"}
    missing = required - raw.keys()
    if missing:
        raise ValueError(f"Question {position}: missing fields: {', '.join(sorted(missing))}.")
    try:
        language = CodingLanguage(str(raw["language"]).upper())
        difficulty = Difficulty(str(raw["difficulty"]).upper())
    except ValueError as error:
        raise ValueError(f"Question {position}: language must be JAVA, PYTHON, C, or CPP; difficulty must be EASY, MEDIUM, or HARD.") from error
    for field in ("title", "description", "starter_code"):
        if not isinstance(raw[field], str) or not raw[field].strip():
            raise ValueError(f"Question {position}: {field} must be non-empty text.")
    if not isinstance(raw["marks"], int) or isinstance(raw["marks"], bool) or raw["marks"] <= 0:
        raise ValueError(f"Question {position}: marks must be a positive integer.")
    cases = raw["test_cases"]
    if not isinstance(cases, list) or len(cases) != 5:
        raise ValueError(f"Question {position}: exactly 5 test_cases are required.")
    public_count = 0
    parsed_cases = []
    for case_number, case in enumerate(cases, start=1):
        if not {"input", "expected_output", "is_hidden"} <= case.keys():
            raise ValueError(f"Question {position}, test case {case_number}: input, expected_output, and is_hidden are required.")
        if not isinstance(case["input"], str) or not isinstance(case["expected_output"], str) or not isinstance(case["is_hidden"], bool):
            raise ValueError(f"Question {position}, test case {case_number}: invalid test case field types.")
        public_count += not case["is_hidden"]
        parsed_cases.append(case)
    if public_count != 3:
        raise ValueError(f"Question {position}: exactly 3 public and 2 hidden test cases are required.")
    return {"title": raw["title"].strip(), "language": language, "difficulty": difficulty, "description": raw["description"].strip(), "starter_code": raw["starter_code"], "marks": raw["marks"], "test_cases": parsed_cases}


async def seed_questions() -> None:
    questions = [validate_question(item, index) for index, item in enumerate(read_question_files(), start=1)]
    group_counts = Counter((question["language"].value, question["difficulty"].value) for question in questions)
    expected = {(language.value, difficulty.value) for language in CodingLanguage for difficulty in Difficulty}
    invalid = [f"{language}/{difficulty}: {group_counts[(language, difficulty)]}" for language, difficulty in sorted(expected) if group_counts[(language, difficulty)] != REQUIRED_PER_GROUP]
    if invalid:
        raise ValueError("The bank must contain exactly 10 questions per language/difficulty group. Found " + "; ".join(invalid))
    if len(questions) != 120:
        raise ValueError(f"The bank must contain exactly 120 questions, found {len(questions)}.")

    async with AsyncSessionLocal() as session:
        existing = await session.execute(select(CodingQuestion.id).limit(1))
        if existing.scalar_one_or_none() is not None:
            print("Coding question bank already contains questions. Seeding cancelled to prevent duplicates.")
            return
        for data in questions:
            question = CodingQuestion(title=data["title"], language=data["language"], difficulty=data["difficulty"], description=data["description"], starter_code=data["starter_code"], marks=data["marks"])
            question.test_cases = [CodingTestCase(input=case["input"], expected_output=case["expected_output"], is_hidden=case["is_hidden"]) for case in data["test_cases"]]
            session.add(question)
        await session.commit()
    print("Seeded 120 coding questions and 600 test cases.")


if __name__ == "__main__":
    asyncio.run(seed_questions())
