"""Piston adapter: executes candidate code using question-aware harnesses."""

import asyncio
import ast
import json
import re
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from fastapi import HTTPException, status

from app.core.config import settings
from .model import CodingLanguage


class ExecutionService:

    PISTON_API_URL = settings.PISTON_API_URL

    RUNTIMES = {
        CodingLanguage.C: {
            "language": "c",
            "version": "10.2.0",
            "filename": "main.c",
        },
        CodingLanguage.CPP: {
            "language": "c++",
            "version": "10.2.0",
            "filename": "main.cpp",
        },
        CodingLanguage.JAVA: {
            "language": "java",
            "version": "15.0.2",
            "filename": "Solution.java",
        },
        CodingLanguage.PYTHON: {
            "language": "python",
            "version": "3.12.0",
            "filename": "main.py",
        },
    }

    async def execute(
        self,
        language: CodingLanguage,
        source_code: str,
        starter_code: str,
        stdin: str | None,
    ) -> dict:

        runtime = self.RUNTIMES.get(language)

        if not runtime:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unsupported coding language: {language}",
            )

        if language == CodingLanguage.JAVA:
            source_code = self._build_java_harness(
                source_code,
                starter_code,
                stdin or "",
            )
            stdin = ""

        elif language == CodingLanguage.PYTHON:
            source_code = self._build_python_harness(
                source_code
            )

        elif language == CodingLanguage.C:
            source_code = self._build_c_harness(
                source_code,
                starter_code,
                stdin or "",
            )
            stdin = ""

        elif language == CodingLanguage.CPP:
            source_code = self._build_cpp_harness(
                source_code,
                starter_code,
                stdin or "",
            )
            stdin = ""

        payload = {
            "language": runtime["language"],
            "version": runtime["version"],
            "files": [
                {
                    "name": runtime["filename"],
                    "content": source_code,
                }
            ],
            "stdin": stdin or "",
        }

        print("\n========== EXECUTION DEBUG ==========")
        print("LANGUAGE:", language)
        print("STARTER CODE:")
        print(starter_code)
        print("\nSOURCE SENT TO PISTON:")
        print(source_code)
        print("=====================================\n")

        return await asyncio.to_thread(
            self._submit,
            payload,
        )

    # ============================================================
    # JAVA
    # ============================================================

    @staticmethod
    def _build_java_harness(
        source_code: str,
        starter_code: str,
        test_input: str,
    ) -> str:

        signature = ExecutionService._extract_java_signature(
            starter_code
        )

        parameters = signature["parameters"]
        return_type = signature["return_type"]

        args = ExecutionService._parse_java_arguments(
            parameters,
            test_input,
        )

        argument_declarations = "\n".join(
            (
                f'{parameter["type"]} '
                f'{parameter["name"]} = '
                f'{argument["literal"]};'
            )
            for parameter, argument in zip(
                parameters,
                args,
            )
        )

        argument_names = ", ".join(
            argument["name"]
            for argument in args
        )

        # The source file is Solution.java, so the public class
        # must be Solution.
        solution = re.sub(
            r"\bpublic\s+class\s+Solution\b",
            "public class Solution",
            source_code,
            count=1,
        )

        if not re.search(
            r"\bclass\s+Solution\b",
            solution,
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Java solution must contain class Solution.",
            )

        # --------------------------------------------------------
        # Build output formatting according to the return type.
        # --------------------------------------------------------

        if return_type.count("[]") >= 2:
            output_code = """
                 System.out.print(
                    java.util.Arrays.deepToString(result).replace(" ", "")
                );
        """
        elif return_type.endswith("[]"):
            output_code = """
                 System.out.print(
                    java.util.Arrays.toString(result).replace(" ", "")
                );
        """
        else:
            output_code = """
                System.out.print(result);
        """

        # --------------------------------------------------------
        # Generate main().
        # --------------------------------------------------------

        main_method = f"""

    public static void main(String[] args) throws Exception {{

        {argument_declarations}

        {return_type} result =
            Solution.solve({argument_names});

        {output_code}
    }}
"""

        # Insert main() immediately before the final closing
        # brace of the Solution class.
        last_brace = solution.rfind("}")

        if last_brace == -1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid Java Solution class.",
            )

        solution = (
            solution[:last_brace]
            + main_method
            + solution[last_brace:]
        )

        return solution

    @staticmethod
    def _extract_java_signature(
        starter_code: str,
    ) -> dict:

        pattern = re.compile(
            r"public\s+static\s+"
            r"(?P<return_type>[\w<>\[\], ?]+)"
            r"\s+solve\s*"
            r"\((?P<parameters>[^)]*)\)"
        )

        match = pattern.search(starter_code)

        if not match:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Unable to determine Java solve() signature "
                    "from starter code."
                ),
            )

        return_type = match.group(
            "return_type"
        ).strip()

        parameter_text = match.group(
            "parameters"
        ).strip()

        parameters = []

        if parameter_text:

            for parameter in ExecutionService._split_java_parameters(
                parameter_text
            ):

                parameter = parameter.strip()

                parts = parameter.rsplit(" ", 1)

                if len(parts) != 2:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=(
                            "Invalid Java parameter declaration: "
                            f"{parameter}"
                        ),
                    )

                parameter_type, name = parts

                parameters.append(
                    {
                        "type": parameter_type.strip(),
                        "name": name.strip(),
                    }
                )

        return {
            "return_type": return_type,
            "parameters": parameters,
        }

    @staticmethod
    def _split_java_parameters(
        parameters: str,
    ) -> list[str]:

        result = []
        current = []
        depth = 0

        for char in parameters:

            if char in "<[":
                depth += 1

            elif char in ">]":
                depth -= 1

            if char == "," and depth == 0:

                result.append(
                    "".join(current)
                )

                current = []

            else:
                current.append(char)

        if current:
            result.append(
                "".join(current)
            )

        return result

    @staticmethod
    def _parse_java_arguments(
        parameters: list[dict],
        test_input: str,
    ) -> list[dict]:

        values = ExecutionService._split_top_level_input(
            test_input
        )

        if len(values) != len(parameters):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Test case input does not match the Java "
                    "solve() parameter count."
                ),
            )

        result = []

        for parameter, value in zip(
            parameters,
            values,
        ):

            java_literal = ExecutionService._to_java_literal(
                parameter["type"],
                value,
            )

            result.append(
                {
                    "name": parameter["name"],
                    "literal": java_literal,
                }
            )

        return result

    @staticmethod
    def _split_top_level_input(
        value: str,
    ) -> list[str]:

        value = value.strip()

        if not value:
            return []

        result = []
        current = []

        square_depth = 0
        round_depth = 0
        curly_depth = 0

        in_string = False
        escaped = False

        for char in value:

            if escaped:
                current.append(char)
                escaped = False
                continue

            if char == "\\" and in_string:
                current.append(char)
                escaped = True
                continue

            if char == '"':
                in_string = not in_string
                current.append(char)
                continue

            if not in_string:

                if char == "[":
                    square_depth += 1

                elif char == "]":
                    square_depth -= 1

                elif char == "(":
                    round_depth += 1

                elif char == ")":
                    round_depth -= 1

                elif char == "{":
                    curly_depth += 1

                elif char == "}":
                    curly_depth -= 1

                elif (
                    char == ","
                    and square_depth == 0
                    and round_depth == 0
                    and curly_depth == 0
                ):

                    result.append(
                        "".join(current).strip()
                    )

                    current = []
                    continue

            current.append(char)

        result.append(
            "".join(current).strip()
        )

        return result

    @staticmethod
    def _to_java_literal(
        java_type: str,
        value: str,
    ) -> str:

        java_type = java_type.strip()
        value = value.strip()

        # --------------------------------------------------------
        # Primitive types
        # --------------------------------------------------------

        if java_type == "int":

            try:
                return str(int(value))

            except ValueError as error:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid integer input: {value}",
                ) from error

        if java_type == "long":

            try:
                return f"{int(value)}L"

            except ValueError as error:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid long input: {value}",
                ) from error

        if java_type == "double":

            try:
                return str(float(value))

            except ValueError as error:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid double input: {value}",
                ) from error

        if java_type == "float":

            try:
                return f"{float(value)}f"

            except ValueError as error:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid float input: {value}",
                ) from error

        if java_type == "boolean":

            if value.lower() not in {
                "true",
                "false",
            }:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid boolean input: {value}",
                )

            return value.lower()

        if java_type == "char":

            try:
                parsed = ast.literal_eval(value)

            except Exception as error:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid char input: {value}",
                ) from error

            if (
                not isinstance(parsed, str)
                or len(parsed) != 1
            ):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid char input: {value}",
                )

            escaped = parsed.replace("\\", "\\\\").replace("'", "\\'")
            return f"'{escaped}'"

        # --------------------------------------------------------
        # String
        # --------------------------------------------------------

        if java_type == "String":

            if (
                len(value) >= 2
                and value[0] == '"'
                and value[-1] == '"'
            ):

                try:
                    parsed = ast.literal_eval(value)

                except Exception as error:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"Invalid string input: {value}",
                    ) from error

                return json.dumps(parsed)

            return json.dumps(value)

        # --------------------------------------------------------
        # int[]
        # --------------------------------------------------------

        if java_type == "int[]":

            try:
                values = json.loads(value)

            except json.JSONDecodeError as error:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid integer array: {value}",
                ) from error

            if not isinstance(values, list):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Expected integer array: {value}",
                )

            return (
                "new int[]{"
                + ",".join(
                    str(int(x))
                    for x in values
                )
                + "}"
            )

        # --------------------------------------------------------
        # String[]
        # --------------------------------------------------------

        if java_type == "String[]":

            try:
                values = json.loads(value)

            except json.JSONDecodeError as error:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid string array: {value}",
                ) from error

            if not isinstance(values, list):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Expected string array: {value}",
                )

            return (
                "new String[]{"
                + ",".join(
                    json.dumps(str(x))
                    for x in values
                )
                + "}"
            )

        # --------------------------------------------------------
        # int[][]
        # --------------------------------------------------------

        if java_type == "int[][]":

            try:
                values = json.loads(value)

            except json.JSONDecodeError as error:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid integer matrix: {value}",
                ) from error

            if not isinstance(values, list):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Expected integer matrix: {value}",
                )

            rows = []

            for row in values:

                if not isinstance(row, list):
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="Invalid integer matrix.",
                    )

                rows.append(
                    "new int[]{"
                    + ",".join(
                        str(int(x))
                        for x in row
                    )
                    + "}"
                )

            return (
                "new int[][]{"
                + ",".join(rows)
                + "}"
            )

        # --------------------------------------------------------
        # List<String>
        # --------------------------------------------------------

        if java_type == "List<String>":

            try:
                values = json.loads(value)

            except json.JSONDecodeError as error:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid string list: {value}",
                ) from error

            if not isinstance(values, list):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Expected string list: {value}",
                )

            return (
                "java.util.Arrays.asList("
                + ",".join(
                    json.dumps(str(x))
                    for x in values
                )
                + ")"
            )

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Unsupported Java parameter type: "
                f"{java_type}"
            ),
        )

    # ============================================================
    # PYTHON
    # ============================================================

    @staticmethod
    def _build_python_harness(
        source_code: str,
    ) -> str:

        return source_code + '''

if __name__ == "__main__":
    import sys, ast, json

    _raw = sys.stdin.read()

    def _split_top_level(value):
        value = value.strip()
        if not value:
            return [""]
        result = []
        current = []
        depth = 0
        in_string = False
        string_char = ""
        escaped = False
        for char in value:
            if escaped:
                current.append(char)
                escaped = False
                continue
            if char == "\\\\" and in_string:
                current.append(char)
                escaped = True
                continue
            if in_string:
                current.append(char)
                if char == string_char:
                    in_string = False
                continue
            if char in "'\\"":
                in_string = True
                string_char = char
                current.append(char)
                continue
            if char in "[({":
                depth += 1
            elif char in "])}":
                depth -= 1
            if char == "," and depth == 0:
                result.append("".join(current).strip())
                current = []
                continue
            current.append(char)
        result.append("".join(current).strip())
        return result

    def _parse_arg(text):
        try:
            return ast.literal_eval(text)
        except Exception:
            return text

    _args = [_parse_arg(part) for part in _split_top_level(_raw)]
    _result = solve(*_args)

    if isinstance(_result, bool):
        print("true" if _result else "false", end="")
    elif isinstance(_result, (list, dict, tuple)):
        print(json.dumps(_result, separators=(",", ":")), end="")
    elif _result is not None:
        print(_result, end="")
'''

    # ============================================================
    # C / C++ shared helpers
    # ============================================================

    C_SCALAR_TYPES = {"int", "long", "double", "float", "char"}
    CPP_SCALAR_TYPES = {"int", "long", "double", "float", "char", "bool"}

    @staticmethod
    def _tokenize_c_style_input(test_input: str) -> list[str]:

        tokens = []

        for line in (test_input or "").split("\n"):

            line = line.strip()

            if line == "":
                tokens.append("")
                continue

            for part in ExecutionService._split_top_level_input(line):

                part = part.strip()

                if part != "":
                    tokens.append(part)

        return tokens

    @staticmethod
    def _classify_tokens_with_promotion(
        tokens: list[str],
        needed_array_slots: int,
    ) -> tuple[list[str], list[str]]:

        # Some test inputs represent an empty or single-element array
        # as a blank line or a lone number, which is indistinguishable
        # from a scalar on its own. Promote just enough of them (blank
        # lines first, then lone numbers) to satisfy the number of
        # array-shaped parameters the signature declares.

        flags = [
            ExecutionService._looks_like_array_token(t)
            for t in tokens
        ]

        deficit = needed_array_slots - sum(flags)

        for i in range(len(tokens)):

            if deficit <= 0:
                break

            if not flags[i] and tokens[i] == "":
                flags[i] = True
                deficit -= 1

        for i in range(1, len(tokens)):

            if deficit <= 0:
                break

            if flags[i] or flags[i - 1]:
                continue

            try:
                float(tokens[i])

            except ValueError:
                continue

            flags[i] = True
            deficit -= 1

        array_tokens = [t for t, f in zip(tokens, flags) if f]
        other_tokens = [t for t, f in zip(tokens, flags) if not f]

        return array_tokens, other_tokens

    @staticmethod
    def _trim_surplus_tokens(
        other_tokens: list[str],
        needed_count: int,
        known_lengths: list[int],
    ) -> list[str]:

        # Test inputs sometimes carry a redundant "size" field that
        # has no corresponding parameter (e.g. C++ signatures that
        # infer size from vector::size()). Drop exactly the surplus,
        # preferring tokens whose value matches an already-resolved
        # array's length, falling back to dropping from the front.

        surplus = len(other_tokens) - needed_count

        if surplus <= 0:
            return other_tokens

        remaining = list(other_tokens)
        lengths = list(known_lengths)
        removed = 0
        i = 0

        while i < len(remaining) and removed < surplus:

            try:
                value = int(remaining[i])

            except ValueError:
                i += 1
                continue

            if value in lengths:
                lengths.remove(value)
                del remaining[i]
                removed += 1
                continue

            i += 1

        while removed < surplus and remaining:
            remaining.pop(0)
            removed += 1

        return remaining

    @staticmethod
    def _looks_like_array_token(token: str) -> bool:

        token = token.strip()

        if token.startswith("["):
            return True

        parts = token.split()

        if len(parts) > 1:

            for part in parts:

                try:
                    float(part)

                except ValueError:
                    return False

            return True

        return False

    @staticmethod
    def _parse_flat_array_token(token: str) -> list:

        token = token.strip()

        if token.startswith("["):

            try:
                values = json.loads(token)

            except json.JSONDecodeError as error:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid array input: {token}",
                ) from error

            if not isinstance(values, list):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Expected array input: {token}",
                )

            return values

        if token == "":
            return []

        values = []

        for part in token.split():

            try:
                values.append(int(part))

            except ValueError:
                values.append(float(part))

        return values

    # ============================================================
    # C
    # ============================================================

    @staticmethod
    def _parse_c_signature(starter_code: str) -> dict:

        pattern = re.compile(
            r"(?P<return_type>[A-Za-z_][\w\s\*]*?)\s+solve\s*"
            r"\((?P<parameters>[^)]*)\)"
        )

        match = pattern.search(starter_code)

        if not match:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Unable to determine solve() signature "
                    "from starter code."
                ),
            )

        return_type = match.group("return_type").strip()
        parameter_text = match.group("parameters").strip()

        parameters = []

        if parameter_text and parameter_text != "void":

            for index, raw in enumerate(
                ExecutionService._split_top_level_input(parameter_text)
            ):
                parameters.append(
                    ExecutionService._parse_c_param(raw.strip(), index)
                )

        return {
            "return_type": return_type,
            "parameters": parameters,
        }

    @staticmethod
    def _parse_c_param(raw: str, index: int) -> dict:

        match = re.match(
            r"^(?P<base>[A-Za-z_][\w\s\*]*?)\s+"
            r"(?P<name>[A-Za-z_]\w*)"
            r"(?P<brackets>(\s*\[[^\]]*\])*)\s*$",
            raw,
        )

        if not match:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Unsupported parameter (unable to parse): "
                    f"{raw}"
                ),
            )

        base = match.group("base").strip()
        name = match.group("name")
        brackets_str = match.group("brackets") or ""

        brackets = [
            b.strip()
            for b in re.findall(r"\[([^\]]*)\]", brackets_str)
        ]

        base_type = base.rstrip("*").strip()

        if len(brackets) >= 2:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Unsupported parameter (multi-dimensional "
                    f"array): {raw}"
                ),
            )

        if base_type not in ExecutionService.C_SCALAR_TYPES:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unsupported parameter type: {raw}",
            )

        if not brackets:
            return {
                "raw": raw,
                "base_type": base_type,
                "name": name,
                "index": index,
                "kind": "scalar",
            }

        bracket_value = brackets[0]

        if bracket_value:

            try:
                size_literal = int(bracket_value)

            except ValueError:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=(
                        "Unsupported parameter (variable-size "
                        f"array): {raw}"
                    ),
                )

            return {
                "raw": raw,
                "base_type": base_type,
                "name": name,
                "index": index,
                "kind": "sized_output",
                "output_size": size_literal,
            }

        if base_type == "char":
            return {
                "raw": raw,
                "base_type": base_type,
                "name": name,
                "index": index,
                "kind": "string",
            }

        return {
            "raw": raw,
            "base_type": base_type,
            "name": name,
            "index": index,
            "kind": "numeric_array",
        }

    @staticmethod
    def _resolve_c_arguments(
        parameters: list[dict],
        test_input: str,
    ) -> None:

        tokens = ExecutionService._tokenize_c_style_input(test_input)

        array_params = [
            p for p in parameters if p["kind"] == "numeric_array"
        ]

        array_tokens, other_tokens = (
            ExecutionService._classify_tokens_with_promotion(
                tokens, len(array_params)
            )
        )

        matched = min(len(array_params), len(array_tokens))
        input_arrays = array_params[:matched]
        output_arrays = array_params[matched:]

        for param, token in zip(input_arrays, array_tokens):
            param["value"] = ExecutionService._parse_flat_array_token(
                token
            )

        if matched == 0 and array_params:

            for param in array_params:
                param["value"] = []

            output_arrays = []

        else:

            primary_len = (
                len(input_arrays[0]["value"]) if input_arrays else 0
            )

            for param in output_arrays:
                param["output_size"] = primary_len

        token_consuming = sorted(
            [
                p for p in parameters
                if p["kind"] in ("scalar", "string")
            ],
            key=lambda p: p["index"],
        )

        known_lengths = [len(p["value"]) for p in input_arrays]

        other_tokens = ExecutionService._trim_surplus_tokens(
            other_tokens, len(token_consuming), known_lengths
        )

        if len(other_tokens) < len(token_consuming):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Test case input does not match the "
                    "solve() parameter count."
                ),
            )

        for param, token in zip(token_consuming, other_tokens):

            if param["kind"] == "string":
                param["value"] = token.strip()

                if (
                    len(param["value"]) >= 2
                    and param["value"][0] == '"'
                    and param["value"][-1] == '"'
                ):
                    try:
                        param["value"] = ast.literal_eval(
                            param["value"]
                        )
                    except Exception:
                        pass

            else:
                param["value"] = ExecutionService._parse_c_scalar(
                    param["base_type"], token
                )

    @staticmethod
    def _parse_c_scalar(base_type: str, token: str):

        token = token.strip()

        if base_type in ("int", "long"):

            try:
                return int(token)

            except ValueError as error:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid integer input: {token}",
                ) from error

        if base_type in ("double", "float"):

            try:
                return float(token)

            except ValueError as error:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid number input: {token}",
                ) from error

        if base_type == "char":

            value = token

            if (
                len(value) >= 2
                and value[0] == "'"
                and value[-1] == "'"
            ):
                try:
                    value = ast.literal_eval(value)
                except Exception:
                    value = value[1:-1]

            if len(value) != 1:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid char input: {token}",
                )

            return value

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported scalar type: {base_type}",
        )

    @staticmethod
    def _c_scalar_literal(base_type: str, value) -> str:

        if base_type in ("int", "long"):
            return str(int(value))

        if base_type == "double":
            return str(float(value))

        if base_type == "float":
            return f"{float(value)}f"

        if base_type == "char":
            escaped = str(value).replace("\\", "\\\\").replace(
                "'", "\\'"
            )
            return f"'{escaped}'"

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported scalar type: {base_type}",
        )

    @staticmethod
    def _c_string_literal(value: str) -> str:

        escaped = (
            value.replace("\\", "\\\\")
            .replace('"', '\\"')
            .replace("\n", "\\n")
        )

        return f'"{escaped}"'

    @staticmethod
    def _build_c_harness(
        source_code: str,
        starter_code: str,
        test_input: str,
    ) -> str:

        signature = ExecutionService._parse_c_signature(starter_code)
        parameters = signature["parameters"]
        return_type = signature["return_type"].replace(" ", "")

        if return_type == "char*":
            return_type = "char*"

        ExecutionService._resolve_c_arguments(parameters, test_input)

        declarations = []
        call_args = []
        output_target = None

        for param in parameters:

            kind = param["kind"]
            name = param["name"]
            base = param["base_type"]

            if kind == "scalar":
                literal = ExecutionService._c_scalar_literal(
                    base, param["value"]
                )
                declarations.append(f"{base} {name} = {literal};")
                call_args.append(name)

            elif kind == "string":
                literal = ExecutionService._c_string_literal(
                    param["value"]
                )
                declarations.append(f"char {name}[] = {literal};")
                call_args.append(name)

            elif kind == "numeric_array":

                if "value" in param:
                    items = ",".join(
                        str(x) for x in param["value"]
                    )
                    size = max(len(param["value"]), 1)
                    declarations.append(
                        f"{base} {name}[{size}] = {{{items}}};"
                    )

                else:
                    size = max(param.get("output_size", 0), 1)
                    declarations.append(
                        f"{base} {name}[{size}] = {{0}};"
                    )
                    output_target = (
                        name, base, param.get("output_size", 0)
                    )

                call_args.append(name)

            elif kind == "sized_output":
                size = param["output_size"]
                declarations.append(
                    f"{base} {name}[{size}] = {{0}};"
                )
                call_args.append(name)
                output_target = (name, base, size)

        declaration_code = "\n    ".join(declarations)
        call_code = f"solve({', '.join(call_args)})"

        if return_type == "void":

            if output_target is None:

                mutated = [
                    p for p in parameters
                    if p["kind"] == "numeric_array"
                    and "value" in p
                ]

                if len(mutated) != 1:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=(
                            "Unable to determine what a void "
                            "solve() should print."
                        ),
                    )

                output_target = (
                    mutated[0]["name"],
                    mutated[0]["base_type"],
                    len(mutated[0]["value"]),
                )

            out_name, out_base, out_size = output_target
            fmt = "%d" if out_base in ("int", "long") else "%g"

            body = f"""
    {call_code};
    for (int _i = 0; _i < {out_size}; _i++) {{
        if (_i > 0) printf(" ");
        printf("{fmt}", {out_name}[_i]);
    }}
"""

        elif return_type in ("int", "long"):
            body = f"""
    {return_type} result = {call_code};
    printf("%d", result);
"""

        elif return_type in ("double", "float"):
            body = f"""
    {return_type} result = {call_code};
    print_double((double)result);
"""

        elif return_type == "char":
            body = f"""
    char result = {call_code};
    printf("%c", result);
"""

        elif return_type == "char*":
            body = f"""
    char* result = {call_code};
    printf("%s", result);
"""

        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unsupported C return type: {return_type}",
            )

        return f"""#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static void print_double(double v) {{
    char buf[64];
    snprintf(buf, sizeof(buf), "%g", v);
    if (!strchr(buf, '.') && !strchr(buf, 'e')) {{
        printf("%s.0", buf);
    }} else {{
        printf("%s", buf);
    }}
}}

{source_code}

int main(void) {{
    {declaration_code}
    {body}
    return 0;
}}
"""

    # ============================================================
    # C++
    # ============================================================

    @staticmethod
    def _parse_cpp_signature(starter_code: str) -> dict:

        pattern = re.compile(
            r"(?P<return_type>[\w<>:, ]+?)\s+solve\s*"
            r"\((?P<parameters>[^)]*)\)"
        )

        match = pattern.search(starter_code)

        if not match:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Unable to determine solve() signature "
                    "from starter code."
                ),
            )

        return_type = re.sub(
            r"\s+", "", match.group("return_type").strip()
        )
        parameter_text = match.group("parameters").strip()

        parameters = []

        if parameter_text and parameter_text != "void":

            for index, raw in enumerate(
                ExecutionService._split_top_level_input(parameter_text)
            ):
                parameters.append(
                    ExecutionService._parse_cpp_param(raw.strip(), index)
                )

        return {
            "return_type": return_type,
            "parameters": parameters,
        }

    @staticmethod
    def _parse_cpp_param(raw: str, index: int) -> dict:

        normalized = re.sub(r"\s+", " ", raw.replace("&", " & ")).strip()
        tokens = normalized.rsplit(" ", 1)

        if len(tokens) != 2:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unable to parse C++ parameter: {raw}",
            )

        base_part, name = tokens
        base_type = re.sub(r"\s+", "", base_part.replace("&", ""))

        supported = (
            ExecutionService.CPP_SCALAR_TYPES
            | {"string", "vector<int>", "vector<vector<int>>"}
        )

        if base_type not in supported:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unsupported C++ parameter type: {raw}",
            )

        return {
            "raw": raw,
            "base_type": base_type,
            "name": name,
            "index": index,
        }

    @staticmethod
    def _resolve_cpp_arguments(
        parameters: list[dict],
        test_input: str,
    ) -> None:

        tokens = ExecutionService._tokenize_c_style_input(test_input)

        matrix_params = [
            p for p in parameters
            if p["base_type"] == "vector<vector<int>>"
        ]
        array_params = [
            p for p in parameters if p["base_type"] == "vector<int>"
        ]

        array_tokens, other_tokens = (
            ExecutionService._classify_tokens_with_promotion(
                tokens, len(matrix_params) + len(array_params)
            )
        )

        parsed_array_tokens = [
            ExecutionService._parse_flat_array_token(t)
            for t in array_tokens
        ]

        definite_matrix = [
            v for v in parsed_array_tokens
            if len(v) > 0 and isinstance(v[0], list)
        ]
        definite_flat = [
            v for v in parsed_array_tokens
            if len(v) > 0 and not isinstance(v[0], list)
        ]
        ambiguous_empty = [
            v for v in parsed_array_tokens if len(v) == 0
        ]

        matrix_tokens = list(definite_matrix)
        flat_tokens = list(definite_flat)

        for value in ambiguous_empty:

            if len(matrix_tokens) < len(matrix_params):
                matrix_tokens.append(value)

            else:
                flat_tokens.append(value)

        for param, value in zip(matrix_params, matrix_tokens):
            param["value"] = value

        for param, value in zip(array_params, flat_tokens):
            param["value"] = value

        for param in matrix_params + array_params:

            if "value" not in param:
                param["value"] = []

        token_consuming = sorted(
            [
                p for p in parameters
                if p["base_type"] in (
                    ExecutionService.CPP_SCALAR_TYPES | {"string"}
                )
            ],
            key=lambda p: p["index"],
        )

        known_lengths = [
            len(p["value"]) for p in matrix_params + array_params
        ]

        other_tokens = ExecutionService._trim_surplus_tokens(
            other_tokens, len(token_consuming), known_lengths
        )

        if len(other_tokens) < len(token_consuming):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Test case input does not match the "
                    "solve() parameter count."
                ),
            )

        for param, token in zip(token_consuming, other_tokens):

            if param["base_type"] == "string":

                value = token.strip()

                if (
                    len(value) >= 2
                    and value[0] == '"'
                    and value[-1] == '"'
                ):
                    try:
                        value = ast.literal_eval(value)
                    except Exception:
                        pass

                param["value"] = value

            elif param["base_type"] == "bool":
                param["value"] = token.strip().lower() == "true"

            else:
                param["value"] = ExecutionService._parse_c_scalar(
                    param["base_type"], token
                )

    @staticmethod
    def _cpp_literal(param: dict) -> str:

        base = param["base_type"]
        value = param["value"]

        if base == "vector<int>":
            items = ",".join(str(int(x)) for x in value)
            return f"vector<int>{{{items}}}"

        if base == "vector<vector<int>>":
            rows = ",".join(
                "{" + ",".join(str(int(x)) for x in row) + "}"
                for row in value
            )
            return f"vector<vector<int>>{{{rows}}}"

        if base == "string":
            escaped = (
                str(value).replace("\\", "\\\\").replace('"', '\\"')
            )
            return f'string("{escaped}")'

        if base == "bool":
            return "true" if value else "false"

        if base == "char":
            escaped = str(value).replace("\\", "\\\\").replace(
                "'", "\\'"
            )
            return f"'{escaped}'"

        if base in ("int", "long"):
            return str(int(value))

        if base == "double":
            return str(float(value))

        if base == "float":
            return f"{float(value)}f"

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported C++ parameter type: {base}",
        )

    @staticmethod
    def _build_cpp_harness(
        source_code: str,
        starter_code: str,
        test_input: str,
    ) -> str:

        signature = ExecutionService._parse_cpp_signature(starter_code)
        parameters = signature["parameters"]
        return_type = signature["return_type"]

        ExecutionService._resolve_cpp_arguments(parameters, test_input)

        declarations = []
        call_args = []

        for param in parameters:

            literal = ExecutionService._cpp_literal(param)
            cpp_type = param["base_type"]

            if cpp_type in ("vector<int>", "vector<vector<int>>"):
                declarations.append(
                    f"{cpp_type} {param['name']} = {literal};"
                )
            else:
                declarations.append(
                    f"{cpp_type} {param['name']} = {literal};"
                )

            call_args.append(param["name"])

        declaration_code = "\n    ".join(declarations)
        call_code = f"solve({', '.join(call_args)})"

        if return_type == "vector<int>":
            print_code = f"""
    vector<int> result = {call_code};
    for (size_t _i = 0; _i < result.size(); _i++) {{
        if (_i > 0) cout << " ";
        cout << result[_i];
    }}
"""
        elif return_type == "vector<vector<int>>":
            print_code = f"""
    vector<vector<int>> result = {call_code};
    cout << "[";
    for (size_t _i = 0; _i < result.size(); _i++) {{
        if (_i > 0) cout << ",";
        cout << "[";
        for (size_t _j = 0; _j < result[_i].size(); _j++) {{
            if (_j > 0) cout << ",";
            cout << result[_i][_j];
        }}
        cout << "]";
    }}
    cout << "]";
"""
        elif return_type == "bool":
            print_code = f"""
    bool result = {call_code};
    cout << (result ? "true" : "false");
"""
        elif return_type == "string":
            print_code = f"""
    string result = {call_code};
    cout << result;
"""
        elif return_type == "char":
            print_code = f"""
    char result = {call_code};
    cout << result;
"""
        elif return_type in ("int", "long"):
            print_code = f"""
    {return_type} result = {call_code};
    cout << result;
"""
        elif return_type in ("double", "float"):
            print_code = f"""
    {return_type} result = {call_code};
    cout << print_double((double)result);
"""
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unsupported C++ return type: {return_type}",
            )

        return f"""#include <bits/stdc++.h>
using namespace std;

static string print_double(double v) {{
    ostringstream out;
    out << v;
    string s = out.str();
    if (s.find('.') == string::npos && s.find('e') == string::npos) {{
        s += ".0";
    }}
    return s;
}}

{source_code}

int main() {{
    {declaration_code}
    {print_code}
    return 0;
}}
"""

    # ============================================================
    # PISTON
    # ============================================================

    def _submit(
        self,
        payload: dict,
    ) -> dict:

        url = (
            f"{self.PISTON_API_URL.rstrip('/')}"
            f"/api/v2/execute"
        )

        headers = {
            "Content-Type": "application/json",
        }

        try:

            request = Request(
                url,
                data=json.dumps(payload).encode(),
                headers=headers,
                method="POST",
            )

            with urlopen(
                request,
                timeout=30,
            ) as response:

                piston_response = json.loads(
                    response.read().decode()
                )

            return self._normalize_response(
                piston_response
            )

        except HTTPError as error:

            try:
                body = error.read().decode()

            except Exception:
                body = str(error)

            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=(
                    "Code execution service returned "
                    f"an error: {body}"
                ),
            ) from error

        except (
            URLError,
            TimeoutError,
        ) as error:

            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=(
                    "Code execution service is unavailable: "
                    f"{error}"
                ),
            ) from error

        except json.JSONDecodeError as error:

            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=(
                    "Code execution service returned "
                    "invalid JSON"
                ),
            ) from error

    @staticmethod
    def _normalize_response(
        piston_response: dict,
    ) -> dict:

        compile_result = piston_response.get(
            "compile"
        )

        if compile_result:

            compile_code = compile_result.get(
                "code"
            )

            compile_output = (
                compile_result.get("stderr")
                or compile_result.get("output")
                or compile_result.get("message")
                or ""
            )

            if compile_code != 0:

                return {
                    "status": {
                        "description":
                            "Compilation Error"
                    },
                    "stdout": "",
                    "stderr":
                        compile_result.get("stderr")
                        or "",
                    "compile_output":
                        compile_output,
                    "message":
                        compile_result.get("message"),
                }

        run_result = piston_response.get(
            "run",
            {},
        )

        run_code = run_result.get("code")
        signal = run_result.get("signal")
        message = run_result.get("message")

        if run_code == 0 and not signal:
            description = "Accepted"
        else:
            description = "Runtime Error"

        return {
            "status": {
                "description": description
            },
            "stdout":
                run_result.get("stdout")
                or "",
            "stderr":
                run_result.get("stderr")
                or "",
            "compile_output": None,
            "message": message,
        }


execution_service = ExecutionService()