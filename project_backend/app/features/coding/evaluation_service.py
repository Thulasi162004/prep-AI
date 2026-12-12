"""Pure evaluation logic. Fetching test cases and persistence stay in the caller."""

from .execution_service import execution_service
from .model import CodingLanguage


class EvaluationService:
    @staticmethod
    def _output(value: str | None) -> str:
        return (value or "").replace("\r\n", "\n").strip()

    async def evaluate(
        self,
        language: CodingLanguage,
        source_code: str,
        starter_code: str,
        test_cases,
    ) -> dict:

        results = []
        passed = 0

        for case in test_cases:
            execution = await execution_service.execute(
                language=language,
                source_code=source_code,
                starter_code=starter_code,
                stdin=case.input,
            )

            status = execution.get("status", {}).get("description", "")

            compile_error = execution.get("compile_output")

            runtime_error = (
                execution.get("stderr")
                or execution.get("message")
            )

            if compile_error:
                return {
                    "status": "COMPILATION_ERROR",
                    "compilation_error": compile_error,
                    "runtime_error": None,
                    "passed": 0,
                    "total": len(test_cases),
                    "results": [],
                }

            if status != "Accepted":
                return {
                    "status": "RUNTIME_ERROR",
                    "compilation_error": None,
                    "runtime_error": runtime_error or status,
                    "passed": passed,
                    "total": len(test_cases),
                    "results": results,
                }

            actual = execution.get("stdout")

            matched = (
                self._output(actual)
                == self._output(case.expected_output)
            )

            passed += int(matched)

            results.append(
                {
                    "passed": matched,
                    "input": case.input,
                    "expected_output": case.expected_output,
                    "actual_output": actual,
                }
            )

        return {
            "status": "PASSED" if passed == len(test_cases) else "FAILED",
            "compilation_error": None,
            "runtime_error": None,
            "passed": passed,
            "total": len(test_cases),
            "results": results,
        }


evaluation_service = EvaluationService()