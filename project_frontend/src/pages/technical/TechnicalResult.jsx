import {
  ArrowLeft,
  CheckCircle2,
  CircleX,
  FileText,
  Home,
  RotateCcw,
  Trophy,
} from "lucide-react";

import { useEffect, useState } from "react";
import {
  useLocation,
  useNavigate,
} from "react-router-dom";


function TechnicalResult() {
  const navigate = useNavigate();
  const location = useLocation();

  const [result, setResult] = useState(null);


  // =========================================================
  // LOAD RESULT
  // =========================================================

  useEffect(() => {
    try {
      // -------------------------------------------------------
      // FIRST: CHECK ROUTER STATE
      // -------------------------------------------------------

      if (location.state?.result) {
        const resultData =
          location.state.result;

        setResult(resultData);

        // Store it so refresh does not immediately lose result
        sessionStorage.setItem(
          "technical_result",
          JSON.stringify(resultData)
        );

        return;
      }


      // -------------------------------------------------------
      // SECOND: CHECK SESSION STORAGE
      // -------------------------------------------------------

      const storedResult =
        sessionStorage.getItem(
          "technical_result"
        );

      if (storedResult) {
        const resultData =
          JSON.parse(storedResult);

        setResult(resultData);

        return;
      }


      // -------------------------------------------------------
      // NO RESULT FOUND
      // -------------------------------------------------------

      console.warn(
        "No technical assessment result found."
      );

      setResult(null);

    } catch (error) {
      console.error(
        "Failed to load technical result:",
        error
      );

      setResult(null);
    }

  }, [location.state]);


  // =========================================================
  // TECHNOLOGY NAME
  // =========================================================

  const getTechnologyName = (
    technology
  ) => {

    switch (technology) {

      case "JAVA":
        return "Java";

      case "PYTHON":
        return "Python";

      case "SQL":
        return "SQL";

      case "LINUX":
        return "Linux";

      case "FULL_STACK":
        return "Full Stack";

      default:
        return technology || "Technical Assessment";
    }
  };


  // =========================================================
  // STATUS
  // =========================================================

  const getStatusLabel = (
    status
  ) => {

    if (!status) {
      return "Completed";
    }

    return String(status)
      .replaceAll("_", " ")
      .replace(
        /\b\w/g,
        (letter) =>
          letter.toUpperCase()
      );
  };


  // =========================================================
  // RESULT NOT FOUND
  // =========================================================

  if (!result) {

    return (
      <div className="min-h-screen bg-[#f8f9fb] text-[#111111]">

        {/* HEADER */}

        <header
          className="bg-white border-b border-gray-200 flex items-center justify-between"
          style={{
            height: "64px",
            padding: "0 34px",
          }}
        >

          <div
            className="font-bold text-gray-950"
            style={{
              fontSize: "24px",
            }}
          >
            PREP.AI
          </div>

          <div
            className="text-gray-600"
            style={{
              fontSize: "14px",
            }}
          >
            Technical Assessment Result
          </div>

          <button
            onClick={() =>
              navigate("/dashboard")
            }
            className="flex items-center text-gray-600 hover:text-gray-900 transition"
            style={{
              gap: "7px",
              fontSize: "14px",
              fontWeight: "600",
            }}
          >

            <Home
              style={{
                width: "18px",
                height: "18px",
              }}
            />

            Dashboard

          </button>

        </header>


        {/* CONTENT */}

        <main
          className="mx-auto"
          style={{
            maxWidth: "1400px",
            padding:
              "70px 34px",
          }}
        >

          <section
            className="bg-white border border-gray-300 rounded-xl text-center"
            style={{
              padding:
                "60px 40px",
            }}
          >

            <CircleX
              className="mx-auto text-red-500"
              style={{
                width: "52px",
                height: "52px",
              }}
            />

            <h1
              className="font-bold text-gray-950"
              style={{
                marginTop: "20px",
                fontSize: "28px",
              }}
            >
              Result Not Found
            </h1>

            <p
              className="text-gray-500"
              style={{
                marginTop: "10px",
                fontSize: "15px",
              }}
            >
              We could not find the technical
              assessment result.
            </p>

            <button
              onClick={() =>
                navigate("/dashboard")
              }
              className="bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition"
              style={{
                marginTop: "26px",
                padding:
                  "12px 24px",
              }}
            >
              Back to Dashboard
            </button>

          </section>

        </main>

      </div>
    );
  }


  // =========================================================
  // RESULT VALUES
  // =========================================================

  const percentage =
    Number(result.percentage || 0);

  const totalMarks =
    Number(result.total_marks || 0);

  const obtainedMarks =
    Number(result.obtained_marks || 0);

  const totalQuestions =
    Number(
      result.total_questions || 0
    );

  const attemptedQuestions =
    Number(
      result.attempted_questions || 0
    );

  const correctAnswers =
    Number(
      result.correct_answers || 0
    );


  // =========================================================
  // MAIN UI
  // =========================================================

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-[#111111]">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <header
        className="bg-white border-b border-gray-200 flex items-center justify-between"
        style={{
          height: "64px",
          padding: "0 34px",
        }}
      >

        <div
          className="font-bold text-gray-950"
          style={{
            fontSize: "24px",
          }}
        >
          PREP.AI
        </div>

        <div
          className="text-gray-600"
          style={{
            fontSize: "14px",
          }}
        >
          Technical Assessment Result
        </div>

        <button
          onClick={() =>
            navigate("/dashboard")
          }
          className="flex items-center text-gray-600 hover:text-gray-900 transition"
          style={{
            gap: "7px",
            fontSize: "14px",
            fontWeight: "600",
          }}
        >

          <Home
            style={{
              width: "18px",
              height: "18px",
            }}
          />

          Dashboard

        </button>

      </header>


      {/* =====================================================
          MAIN
      ===================================================== */}

      <main
        className="mx-auto"
        style={{
          maxWidth: "1400px",
          padding:
            "48px 34px 70px",
        }}
      >

        {/* ===================================================
            RESULT HEADER
        =================================================== */}

        <section
          className="bg-white border border-gray-300 rounded-xl text-center"
          style={{
            padding:
              "44px 40px",
          }}
        >

          <div
            className="mx-auto flex items-center justify-center rounded-full"
            style={{
              width: "76px",
              height: "76px",
              backgroundColor:
                percentage >= 50
                  ? "#dcfce7"
                  : "#fee2e2",
            }}
          >

            {percentage >= 50 ? (

              <Trophy
                className="text-green-600"
                style={{
                  width: "38px",
                  height: "38px",
                }}
              />

            ) : (

              <CircleX
                className="text-red-600"
                style={{
                  width: "38px",
                  height: "38px",
                }}
              />

            )}

          </div>


          <h1
            className="font-bold text-gray-950"
            style={{
              marginTop: "22px",
              fontSize: "36px",
              lineHeight: "1.2",
            }}
          >
            Technical Assessment
            Completed
          </h1>


          <p
            className="text-gray-500"
            style={{
              marginTop: "10px",
              fontSize: "16px",
            }}
          >
            {getTechnologyName(
              result.technology
            )}
          </p>


          <div
            className="flex items-center justify-center"
            style={{
              gap: "10px",
              marginTop: "24px",
            }}
          >

            <span
              className="font-bold text-gray-950"
              style={{
                fontSize: "52px",
                lineHeight: "1",
              }}
            >
              {percentage.toFixed(1)}%
            </span>

          </div>


          <div
            className="inline-flex items-center rounded-full"
            style={{
              marginTop: "18px",
              padding:
                "7px 14px",
              backgroundColor:
                percentage >= 50
                  ? "#dcfce7"
                  : "#fee2e2",
              color:
                percentage >= 50
                  ? "#166534"
                  : "#991b1b",
              fontSize: "13px",
              fontWeight: "600",
            }}
          >
            {getStatusLabel(
              result.status
            )}
          </div>

        </section>


        {/* ===================================================
            STATISTICS
        =================================================== */}

        <section
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4"
          style={{
            gap: "20px",
            marginTop: "24px",
          }}
        >

          {/* TOTAL QUESTIONS */}

          <div
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              padding:
                "26px 28px",
            }}
          >

            <div
              className="flex items-center"
              style={{
                gap: "12px",
              }}
            >

              <div
                className="flex items-center justify-center rounded-xl"
                style={{
                  width: "46px",
                  height: "46px",
                  backgroundColor:
                    "#dceaff",
                }}
              >

                <FileText
                  className="text-blue-700"
                  style={{
                    width: "22px",
                    height: "22px",
                  }}
                />

              </div>

              <div>

                <p
                  className="text-gray-500"
                  style={{
                    fontSize: "13px",
                  }}
                >
                  Total Questions
                </p>

                <p
                  className="font-bold text-gray-950"
                  style={{
                    marginTop: "4px",
                    fontSize: "24px",
                  }}
                >
                  {totalQuestions}
                </p>

              </div>

            </div>

          </div>


          {/* ATTEMPTED */}

          <div
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              padding:
                "26px 28px",
            }}
          >

            <div
              className="flex items-center"
              style={{
                gap: "12px",
              }}
            >

              <div
                className="flex items-center justify-center rounded-xl"
                style={{
                  width: "46px",
                  height: "46px",
                  backgroundColor:
                    "#dcfce7",
                }}
              >

                <CheckCircle2
                  className="text-green-700"
                  style={{
                    width: "22px",
                    height: "22px",
                  }}
                />

              </div>

              <div>

                <p
                  className="text-gray-500"
                  style={{
                    fontSize: "13px",
                  }}
                >
                  Attempted
                </p>

                <p
                  className="font-bold text-gray-950"
                  style={{
                    marginTop: "4px",
                    fontSize: "24px",
                  }}
                >
                  {attemptedQuestions}
                </p>

              </div>

            </div>

          </div>


          {/* CORRECT */}

          <div
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              padding:
                "26px 28px",
            }}
          >

            <div
              className="flex items-center"
              style={{
                gap: "12px",
              }}
            >

              <div
                className="flex items-center justify-center rounded-xl"
                style={{
                  width: "46px",
                  height: "46px",
                  backgroundColor:
                    "#dceaff",
                }}
              >

                <CheckCircle2
                  className="text-blue-700"
                  style={{
                    width: "22px",
                    height: "22px",
                  }}
                />

              </div>

              <div>

                <p
                  className="text-gray-500"
                  style={{
                    fontSize: "13px",
                  }}
                >
                  Correct Answers
                </p>

                <p
                  className="font-bold text-gray-950"
                  style={{
                    marginTop: "4px",
                    fontSize: "24px",
                  }}
                >
                  {correctAnswers}
                </p>

              </div>

            </div>

          </div>


          {/* MARKS */}

          <div
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              padding:
                "26px 28px",
            }}
          >

            <div
              className="flex items-center"
              style={{
                gap: "12px",
              }}
            >

              <div
                className="flex items-center justify-center rounded-xl"
                style={{
                  width: "46px",
                  height: "46px",
                  backgroundColor:
                    "#fef3c7",
                }}
              >

                <Trophy
                  className="text-yellow-700"
                  style={{
                    width: "22px",
                    height: "22px",
                  }}
                />

              </div>

              <div>

                <p
                  className="text-gray-500"
                  style={{
                    fontSize: "13px",
                  }}
                >
                  Marks
                </p>

                <p
                  className="font-bold text-gray-950"
                  style={{
                    marginTop: "4px",
                    fontSize: "24px",
                  }}
                >
                  {obtainedMarks}
                  {" / "}
                  {totalMarks}
                </p>

              </div>

            </div>

          </div>

        </section>


        {/* ===================================================
            SCORE BREAKDOWN
        =================================================== */}

        <section
          className="bg-white border border-gray-300 rounded-xl"
          style={{
            marginTop: "24px",
            padding:
              "34px 36px",
          }}
        >

          <div
            className="flex items-center justify-between"
            style={{
              marginBottom:
                "18px",
            }}
          >

            <h2
              className="font-bold text-gray-950"
              style={{
                fontSize: "22px",
              }}
            >
              Score Breakdown
            </h2>

            <span
              className="text-gray-500"
              style={{
                fontSize: "13px",
              }}
            >
              {obtainedMarks} of{" "}
              {totalMarks} marks
            </span>

          </div>


          <div
            className="w-full bg-gray-200 rounded-full overflow-hidden"
            style={{
              height: "10px",
            }}
          >

            <div
              className="bg-blue-600 rounded-full transition-all"
              style={{
                width: `${Math.min(
                  Math.max(
                    percentage,
                    0
                  ),
                  100
                )}%`,
                height: "10px",
              }}
            />

          </div>


          <div
            className="grid grid-cols-1 md:grid-cols-3"
            style={{
              gap: "20px",
              marginTop: "24px",
            }}
          >

            <div>

              <p
                className="text-gray-500"
                style={{
                  fontSize: "13px",
                }}
              >
                Correct
              </p>

              <p
                className="font-semibold text-green-700"
                style={{
                  marginTop: "5px",
                  fontSize: "20px",
                }}
              >
                {correctAnswers}
              </p>

            </div>


            <div>

              <p
                className="text-gray-500"
                style={{
                  fontSize: "13px",
                }}
              >
                Incorrect
              </p>

              <p
                className="font-semibold text-red-600"
                style={{
                  marginTop: "5px",
                  fontSize: "20px",
                }}
              >
                {Math.max(
                  attemptedQuestions -
                    correctAnswers,
                  0
                )}
              </p>

            </div>


            <div>

              <p
                className="text-gray-500"
                style={{
                  fontSize: "13px",
                }}
              >
                Not Attempted
              </p>

              <p
                className="font-semibold text-gray-700"
                style={{
                  marginTop: "5px",
                  fontSize: "20px",
                }}
              >
                {Math.max(
                  totalQuestions -
                    attemptedQuestions,
                  0
                )}
              </p>

            </div>

          </div>

        </section>


        {/* ===================================================
            ACTIONS
        =================================================== */}

        <div
          className="flex items-center justify-between"
          style={{
            marginTop: "28px",
          }}
        >

          <button
            onClick={() =>
              navigate("/dashboard")
            }
            className="bg-white border border-gray-800 rounded-lg flex items-center font-medium hover:bg-gray-100 transition"
            style={{
              padding:
                "12px 24px",
              gap: "8px",
            }}
          >

            <ArrowLeft
              style={{
                width: "18px",
                height: "18px",
              }}
            />

            Back to Dashboard

          </button>


          <button
            onClick={() => {
              sessionStorage.removeItem(
                "technical_result"
              );

              navigate(
                "/technical/instructions"
              );
            }}
            className="bg-black text-white rounded-lg flex items-center font-semibold hover:bg-gray-800 transition"
            style={{
              padding:
                "12px 26px",
              gap: "8px",
            }}
          >

            <RotateCcw
              style={{
                width: "18px",
                height: "18px",
              }}
            />

            Take Another Assessment

          </button>

        </div>

      </main>


      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer
        className="bg-white border-t border-gray-300"
        style={{
          padding:
            "24px 34px",
        }}
      >

        <div
          className="mx-auto flex flex-col md:flex-row items-center justify-between"
          style={{
            maxWidth:
              "1400px",
            gap: "20px",
          }}
        >

          <div
            className="font-bold"
            style={{
              fontSize: "14px",
            }}
          >
            PREP.AI
          </div>

          <div
            className="flex items-center text-gray-500"
            style={{
              gap: "28px",
              fontSize: "13px",
            }}
          >

            <span>
              Terms of Service
            </span>

            <span>
              Privacy Policy
            </span>

            <span>
              Contact Support
            </span>

          </div>

          <div
            className="text-gray-500"
            style={{
              fontSize: "13px",
            }}
          >
            © 2024 PREP.AI Assessment
            Systems. All rights reserved.
          </div>

        </div>

      </footer>

    </div>
  );
}


export default TechnicalResult;