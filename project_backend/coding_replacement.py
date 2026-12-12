"""
Replaces the coding questions that can't run on the new typed-argument
harness (structs, trees, linked lists, 2D VLAs) with harness-compatible
equivalents.

For each entry below, it looks up the existing question by
(title, language). If found, it updates that row in place (title,
difficulty, description, starter_code, marks) and swaps its test
cases -- the question's id stays the same, so any existing
CodingSubmission rows pointing at it are untouched. If a match isn't
found, it's skipped and reported at the end so nothing gets silently
duplicated.

USAGE
    python replace_questions.py            # dry run - just prints the plan
    python replace_questions.py --apply    # actually writes to the DB

Run this from wherever `app` is importable (same place you'd run the
FastAPI app from).

NOTE: adjust the import below if your coding module doesn't live at
app.features.coding.model -- this repo's app.core.database imports
suggest that path (sibling to app.features.aptitude.model), but I
can't see your actual package layout from here.
"""

import argparse
import asyncio

from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.core.database import AsyncSessionLocal, engine
from app.features.aptitude.model import Difficulty
from app.features.coding.model import (
    CodingLanguage,
    CodingQuestion,
    CodingTestCase,
)


# ============================================================
# Replacement data
# ============================================================

REPLACEMENTS = [
    {
        "match_title": "Merge Overlapping Intervals",
        "match_language": "C",
        "title": "Kth Largest Element in an Array",
        "language": "C",
        "difficulty": "MEDIUM",
        "description": "Given an integer array and an integer k, return the kth largest element (k=1 means the largest element).",
        "starter_code": "int solve(int arr[], int n, int k)\n{\n\n}",
        "marks": 10,
        "test_cases": [
            {"input": "6\n3 2 1 5 6 4\n2", "expected_output": "5", "is_hidden": False},
            {"input": "9\n3 2 3 1 2 4 5 5 6\n4", "expected_output": "4", "is_hidden": False},
            {"input": "3\n1 2 3\n1", "expected_output": "3", "is_hidden": False},
            {"input": "1\n7\n1", "expected_output": "7", "is_hidden": True},
            {"input": "5\n5 5 5 5 5\n3", "expected_output": "5", "is_hidden": True},
        ],
    },
    {
        "match_title": "Spiral Matrix Traversal",
        "match_language": "C",
        "title": "Longest Palindromic Substring",
        "language": "C",
        "difficulty": "MEDIUM",
        "description": "Given a string, return the longest palindromic substring. If more than one substring has the maximum length, return the one that starts at the smallest index.",
        "starter_code": "char* solve(char s[])\n{\n\n}",
        "marks": 10,
        "test_cases": [
            {"input": "babad", "expected_output": "bab", "is_hidden": False},
            {"input": "cbbd", "expected_output": "bb", "is_hidden": False},
            {"input": "a", "expected_output": "a", "is_hidden": False},
            {"input": "", "expected_output": "", "is_hidden": True},
            {"input": "racecar", "expected_output": "racecar", "is_hidden": True},
        ],
    },
    {
        "match_title": "Rotate Square Matrix",
        "match_language": "C",
        "title": "Subarray Sum Equals K",
        "language": "C",
        "difficulty": "MEDIUM",
        "description": "Given an integer array and an integer k, return the number of contiguous subarrays whose elements sum to k.",
        "starter_code": "int solve(int arr[], int n, int k)\n{\n\n}",
        "marks": 10,
        "test_cases": [
            {"input": "3\n1 1 1\n2", "expected_output": "2", "is_hidden": False},
            {"input": "3\n1 2 3\n3", "expected_output": "2", "is_hidden": False},
            {"input": "1\n1\n1", "expected_output": "1", "is_hidden": False},
            {"input": "5\n1 2 1 2 1\n3", "expected_output": "4", "is_hidden": True},
            {"input": "3\n0 0 0\n0", "expected_output": "6", "is_hidden": True},
        ],
    },
    {
        "match_title": "Word Ladder Length",
        "match_language": "C",
        "title": "Coin Change (Minimum Coins)",
        "language": "C",
        "difficulty": "HARD",
        "description": "Given an array of coin denominations and a target amount, return the fewest number of coins needed to make up that amount. Return -1 if it cannot be made.",
        "starter_code": "int solve(int coins[], int n, int amount)\n{\n\n}",
        "marks": 15,
        "test_cases": [
            {"input": "3\n1 2 5\n11", "expected_output": "3", "is_hidden": False},
            {"input": "1\n2\n3", "expected_output": "-1", "is_hidden": False},
            {"input": "1\n1\n0", "expected_output": "0", "is_hidden": False},
            {"input": "3\n1 3 4\n6", "expected_output": "2", "is_hidden": True},
            {"input": "2\n2 5\n11", "expected_output": "4", "is_hidden": True},
        ],
    },
    {
        "match_title": "Maximum Path Sum in Binary Tree",
        "match_language": "C",
        "title": "Edit Distance",
        "language": "C",
        "difficulty": "HARD",
        "description": "Given two strings, return the minimum number of insert, delete, or replace operations required to convert the first string into the second.",
        "starter_code": "int solve(char word1[], char word2[])\n{\n\n}",
        "marks": 15,
        "test_cases": [
            {"input": "horse\nros", "expected_output": "3", "is_hidden": False},
            {"input": "intention\nexecution", "expected_output": "5", "is_hidden": False},
            {"input": "\n", "expected_output": "0", "is_hidden": False},
            {"input": "abc\n", "expected_output": "3", "is_hidden": True},
            {"input": "\nabc", "expected_output": "3", "is_hidden": True},
        ],
    },
    {
        "match_title": "Minimum Cost to Connect All Points",
        "match_language": "C",
        "title": "Longest Common Subsequence",
        "language": "C",
        "difficulty": "HARD",
        "description": "Given two strings, return the length of their longest common subsequence.",
        "starter_code": "int solve(char text1[], char text2[])\n{\n\n}",
        "marks": 15,
        "test_cases": [
            {"input": "abcde\nace", "expected_output": "3", "is_hidden": False},
            {"input": "abc\nabc", "expected_output": "3", "is_hidden": False},
            {"input": "abc\ndef", "expected_output": "0", "is_hidden": False},
            {"input": "\nabc", "expected_output": "0", "is_hidden": True},
            {"input": "abcba\nabcbcba", "expected_output": "5", "is_hidden": True},
        ],
    },
    {
        "match_title": "Strongly Connected Components Count",
        "match_language": "C",
        "title": "Maximum Product Subarray",
        "language": "C",
        "difficulty": "HARD",
        "description": "Given an integer array, return the largest product obtainable from a contiguous subarray.",
        "starter_code": "int solve(int arr[], int n)\n{\n\n}",
        "marks": 15,
        "test_cases": [
            {"input": "3\n2 3 -2", "expected_output": "6", "is_hidden": False},
            {"input": "3\n-2 0 -1", "expected_output": "0", "is_hidden": False},
            {"input": "1\n5", "expected_output": "5", "is_hidden": False},
            {"input": "4\n-2 3 -4 5", "expected_output": "120", "is_hidden": True},
            {"input": "3\n0 2 3", "expected_output": "6", "is_hidden": True},
        ],
    },
    {
        "match_title": "Merge K Sorted Linked Lists",
        "match_language": "C",
        "title": "Partition Equal Subset Sum",
        "language": "C",
        "difficulty": "HARD",
        "description": "Given an integer array, return 1 if it can be partitioned into two subsets with equal sum, otherwise return 0.",
        "starter_code": "int solve(int arr[], int n)\n{\n\n}",
        "marks": 15,
        "test_cases": [
            {"input": "4\n1 5 11 5", "expected_output": "1", "is_hidden": False},
            {"input": "3\n1 2 3", "expected_output": "1", "is_hidden": False},
            {"input": "3\n1 2 5", "expected_output": "0", "is_hidden": False},
            {"input": "1\n1", "expected_output": "0", "is_hidden": True},
            {"input": "6\n1 1 1 1 1 1", "expected_output": "1", "is_hidden": True},
        ],
    },
    {
        "match_title": "Implement Trie Search",
        "match_language": "CPP",
        "title": "Coin Change (Minimum Coins)",
        "language": "CPP",
        "difficulty": "HARD",
        "description": "Given a list of coin denominations and a target amount, return the fewest number of coins needed to make up that amount. Return -1 if it cannot be made.",
        "starter_code": "int solve(vector<int>& coins, int amount)\n{\n\n}",
        "marks": 15,
        "test_cases": [
            {"input": "3\n1 2 5\n11", "expected_output": "3", "is_hidden": False},
            {"input": "1\n2\n3", "expected_output": "-1", "is_hidden": False},
            {"input": "1\n1\n0", "expected_output": "0", "is_hidden": False},
            {"input": "3\n1 3 4\n6", "expected_output": "2", "is_hidden": True},
            {"input": "2\n2 5\n11", "expected_output": "4", "is_hidden": True},
        ],
    },
    {
        "match_title": "Binary Tree Maximum Width",
        "match_language": "CPP",
        "title": "Longest Common Subsequence",
        "language": "CPP",
        "difficulty": "HARD",
        "description": "Given two strings, return the length of their longest common subsequence.",
        "starter_code": "int solve(string text1, string text2)\n{\n\n}",
        "marks": 15,
        "test_cases": [
            {"input": "abcde\nace", "expected_output": "3", "is_hidden": False},
            {"input": "abc\nabc", "expected_output": "3", "is_hidden": False},
            {"input": "abc\ndef", "expected_output": "0", "is_hidden": False},
            {"input": "\nabc", "expected_output": "0", "is_hidden": True},
            {"input": "abcba\nabcbcba", "expected_output": "5", "is_hidden": True},
        ],
    },
    {
        "match_title": "Maximum Path Sum in Binary Tree",
        "match_language": "PYTHON",
        "title": "Edit Distance",
        "language": "PYTHON",
        "difficulty": "HARD",
        "description": "Given two strings, return the minimum number of insert, delete, or replace operations required to convert the first string into the second.",
        "starter_code": "def solve(word1, word2):\n    # Write your code here\n    pass",
        "marks": 15,
        "test_cases": [
            {"input": '"horse", "ros"', "expected_output": "3", "is_hidden": False},
            {"input": '"intention", "execution"', "expected_output": "5", "is_hidden": False},
            {"input": '"", ""', "expected_output": "0", "is_hidden": False},
            {"input": '"abc", ""', "expected_output": "3", "is_hidden": True},
            {"input": '"", "abc"', "expected_output": "3", "is_hidden": True},
        ],
    },
]


# ============================================================
# Also: 3 expected_output fixes flagged separately (bracket ->
# space-separated, to match the convention every other CPP
# flat-vector question in the set already uses).
# ============================================================

EXPECTED_OUTPUT_FIXES = [
    {
        "match_title": "Spiral Matrix Traversal",
        "match_language": "CPP",
        "fixes": {
            "[1,2,3,6,9,8,7,4,5]": "1 2 3 6 9 8 7 4 5",
        },
    },
    {
        "match_title": "Course Schedule Ordering",
        "match_language": "CPP",
        "fixes": {
            "[0,1]": "0 1",
            "[0,1,2,3]": "0 1 2 3",
            "[0]": "0",
            "[]": "",
            "[0,1,2]": "0 1 2",
        },
    },
    {
        "match_title": "Sliding Window Maximum",
        "match_language": "CPP",
        "fixes": {
            "[3,3,5,5,6,7]": "3 3 5 5 6 7",
            "[1]": "1",
            "[9,8,7]": "9 8 7",
            "[4,4,4]": "4 4 4",
            "[5]": "5",
        },
    },
]


async def apply_replacements(db, apply: bool) -> None:

    for entry in REPLACEMENTS:

        result = await db.execute(
            select(CodingQuestion)
            .options(selectinload(CodingQuestion.test_cases))
            .where(
                CodingQuestion.title == entry["match_title"],
                CodingQuestion.language
                == CodingLanguage[entry["match_language"]],
            )
        )
        question = result.scalar_one_or_none()

        if question is None:
            print(
                f"[NOT FOUND] {entry['match_language']} "
                f"'{entry['match_title']}' -- skipped, "
                "no matching question in the DB."
            )
            continue

        print(
            f"[REPLACE] {entry['match_language']} "
            f"'{entry['match_title']}' (id={question.id}) -> "
            f"'{entry['title']}'"
        )

        if not apply:
            continue

        question.title = entry["title"]
        question.difficulty = Difficulty[entry["difficulty"]]
        question.description = entry["description"]
        question.starter_code = entry["starter_code"]
        question.marks = entry["marks"]

        # Cascade "all, delete-orphan" on CodingQuestion.test_cases
        # means clearing the collection deletes the old rows, and
        # the new ones get inserted with the same coding_question_id
        # -- existing CodingSubmission rows pointing at this question
        # id are untouched.
        question.test_cases.clear()
        await db.flush()

        question.test_cases = [
            CodingTestCase(
                input=tc["input"],
                expected_output=tc["expected_output"],
                is_hidden=tc["is_hidden"],
            )
            for tc in entry["test_cases"]
        ]

    for entry in EXPECTED_OUTPUT_FIXES:

        result = await db.execute(
            select(CodingQuestion)
            .options(selectinload(CodingQuestion.test_cases))
            .where(
                CodingQuestion.title == entry["match_title"],
                CodingQuestion.language
                == CodingLanguage[entry["match_language"]],
            )
        )
        question = result.scalar_one_or_none()

        if question is None:
            print(
                f"[NOT FOUND] {entry['match_language']} "
                f"'{entry['match_title']}' -- skipped "
                "(expected_output fix)."
            )
            continue

        for test_case in question.test_cases:

            old = test_case.expected_output

            if old in entry["fixes"]:

                new = entry["fixes"][old]

                print(
                    f"[FIX OUTPUT] {entry['match_language']} "
                    f"'{entry['match_title']}' test_case id="
                    f"{test_case.id}: '{old}' -> '{new}'"
                )

                if apply:
                    test_case.expected_output = new

    if apply:
        await db.commit()
        print("\nCommitted.")
    else:
        print("\nDry run only -- nothing written. Re-run with --apply to write these changes.")


async def main() -> None:

    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--apply",
        action="store_true",
        help="Actually write to the database. Without this flag, "
        "only prints what would change.",
    )
    args = parser.parse_args()

    async with AsyncSessionLocal() as db:
        await apply_replacements(db, apply=args.apply)

    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())