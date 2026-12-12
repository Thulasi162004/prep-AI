# Coding-question harness contract

The API adds the executable entry point before it sends a candidate solution to
Judge0. Keep the entry point out of `starter_code`; candidates implement only
the function below. Test-case `input` is provided as an unmodified string.

| Language | Required candidate function |
| --- | --- |
| Java | `public static <return type> solve(String input)` inside `Solution` |
| Python | `def solve(input_text: str)` |
| C | `void solve(const char *input, char *output, size_t output_size)` |
| C++ | `<streamable type> solve(const std::string &input)` |

The function must parse the raw input itself and return/write the exact output
expected by the test case. For Java, `Solution` may remain `public` in stored
starter code; the harness converts it to package-private during execution.
