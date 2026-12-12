import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  CheckCircle2,
  XCircle,
  Code2,
  ArrowLeft,
  Award,
  FileCheck2,
  Target,
} from "lucide-react";

import { getCodingResult } from "../../api/codingApi";


// =========================================================
// CODING RESULT
// =========================================================

function CodingResult() {
  const navigate = useNavigate();

  const { assessment_id } = useParams();


  // =========================================================
  // STATE
  // =========================================================

  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  // =========================================================
  // LOAD RESULT
  // =========================================================

  useEffect(() => {
    const loadResult = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getCodingResult(
          assessment_id
        );

        console.log(
          "Coding result response:",
          data
        );

        setResult(data);

      } catch (err) {

        console.error(
          "Failed to load coding result:",
          err
        );

        setError(
          err?.response?.data?.detail ||
          "Unable to load coding result."
        );

      } finally {

        setLoading(false);
      }
    };


    if (assessment_id) {
      loadResult();
    }

  }, [assessment_id]);


  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc]">

        <main
          style={{
            paddingLeft: "clamp(20px, 4vw, 40px)",
            paddingRight: "clamp(20px, 4vw, 40px)",
            paddingTop: "40px",
            paddingBottom: "40px",
          }}
        >

          <div
            className="bg-white border border-gray-300 rounded-xl text-center"
            style={{
              padding: "40px",
            }}
          >

            <p className="text-gray-600">
              Loading coding result...
            </p>

          </div>

        </main>

      </div>
    );
  }


  // =========================================================
  // ERROR
  // =========================================================

  if (error) {
    return (
      <div className="min-h-screen bg-[#f8fafc]">

        <main
          style={{
            paddingLeft: "clamp(20px, 4vw, 40px)",
            paddingRight: "clamp(20px, 4vw, 40px)",
            paddingTop: "40px",
            paddingBottom: "40px",
          }}
        >

          <div
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              padding: "40px",
            }}
          >

            <h2 className="text-xl font-bold text-gray-900">
              Unable to Load Result
            </h2>

            <p
              className="text-red-600"
              style={{
                marginTop: "14px",
              }}
            >
              {error}
            </p>


            <button
              onClick={() =>
                navigate("/dashboard")
              }
              className="bg-black text-white rounded-lg font-semibold flex items-center"
              style={{
                gap: "8px",
                marginTop: "24px",
                padding: "13px 24px",
              }}
            >

              <ArrowLeft size={18} />

              Back to Dashboard

            </button>

          </div>

        </main>

      </div>
    );
  }


  // =========================================================
  // RESULT NOT FOUND
  // =========================================================

  if (!result) {
    return (
      <div className="min-h-screen bg-[#f8fafc]">

        <main
          style={{
            paddingLeft: "clamp(20px, 4vw, 40px)",
            paddingRight: "clamp(20px, 4vw, 40px)",
            paddingTop: "40px",
            paddingBottom: "40px",
          }}
        >

          <div
            className="bg-white border border-gray-300 rounded-xl text-center"
            style={{
              padding: "40px",
            }}
          >

            <p className="text-gray-600">
              Coding result not found.
            </p>

          </div>

        </main>

      </div>
    );
  }


  // =========================================================
  // CALCULATIONS
  // =========================================================

  const questions = result.questions || [];

  const totalQuestions = questions.length;

  const passedQuestions = questions.filter(
    (question) =>
      Number(question.obtained_marks) > 0
  ).length;

  const failedQuestions =
    totalQuestions - passedQuestions;


  // =========================================================
  // MAIN UI
  // =========================================================

  return (
    <div className="min-h-screen bg-[#f8fafc] text-gray-900">


      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="bg-white border-b border-gray-200">

        <div
          className="flex items-center justify-between"
          style={{
            paddingLeft: "clamp(20px, 4vw, 40px)",
            paddingRight: "clamp(20px, 4vw, 40px)",
            paddingTop: "18px",
            paddingBottom: "18px",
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
                width: "52px",
                height: "52px",
                backgroundColor: "#cfe0fb",
              }}
            >

              <Code2
                size={27}
                className="text-[#52627a]"
              />

            </div>


            <div>

              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                Coding Result
              </h1>

              <p
                className="text-[#52627a]"
                style={{
                  marginTop: "4px",
                }}
              >
                Assessment #{assessment_id}
              </p>

            </div>

          </div>

        </div>

      </header>


      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main
        style={{
          paddingLeft: "clamp(20px, 4vw, 40px)",
          paddingRight: "clamp(20px, 4vw, 40px)",
          paddingTop: "40px",
          paddingBottom: "40px",
        }}
      >


        {/* ===================================================
            COMPLETION CARD
        =================================================== */}

        <section
          className="bg-white border border-gray-300 rounded-xl"
          style={{
            padding: "40px 34px",
          }}
        >

          <div
            className="flex flex-col items-center text-center"
          >

            <div
              className="flex items-center justify-center rounded-full"
              style={{
                width: "72px",
                height: "72px",
                backgroundColor: "#dcfce7",
              }}
            >

              <CheckCircle2
                size={38}
                className="text-green-600"
              />

            </div>


            <h2
              className="text-3xl font-bold text-gray-900"
              style={{
                marginTop: "22px",
              }}
            >
              Assessment Completed
            </h2>


            <p
              className="text-[#52627a]"
              style={{
                marginTop: "10px",
              }}
            >
              Your coding assessment has been submitted successfully.
            </p>

          </div>

        </section>


        {/* ===================================================
            SUMMARY CARDS
        =================================================== */}

        <section
          className="grid grid-cols-1 md:grid-cols-3"
          style={{
            marginTop: "24px",
            gap: "24px",
          }}
        >

          {/* TOTAL SCORE */}

          <div
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              padding: "28px 32px",
            }}
          >

            <div
              className="flex items-center"
              style={{
                gap: "12px",
              }}
            >

              <Award
                size={24}
                className="text-[#52627a]"
              />

              <p className="text-sm text-[#52627a]">
                Total Score
              </p>

            </div>


            <p
              className="text-3xl font-bold text-gray-900"
              style={{
                marginTop: "12px",
              }}
            >
              {result.total_score}
            </p>

          </div>


          {/* PERCENTAGE */}

          <div
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              padding: "28px 32px",
            }}
          >

            <div
              className="flex items-center"
              style={{
                gap: "12px",
              }}
            >

              <Target
                size={24}
                className="text-[#52627a]"
              />

              <p className="text-sm text-[#52627a]">
                Percentage
              </p>

            </div>


            <p
              className="text-3xl font-bold text-gray-900"
              style={{
                marginTop: "12px",
              }}
            >
              {result.percentage}%
            </p>

          </div>


          {/* QUESTIONS */}

          <div
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              padding: "28px 32px",
            }}
          >

            <div
              className="flex items-center"
              style={{
                gap: "12px",
              }}
            >

              <FileCheck2
                size={24}
                className="text-[#52627a]"
              />

              <p className="text-sm text-[#52627a]">
                Questions
              </p>

            </div>


            <p
              className="text-3xl font-bold text-gray-900"
              style={{
                marginTop: "12px",
              }}
            >
              {totalQuestions}
            </p>

          </div>

        </section>


        {/* ===================================================
            PERFORMANCE SUMMARY
        =================================================== */}

        <section
          className="grid grid-cols-1 md:grid-cols-2"
          style={{
            marginTop: "24px",
            gap: "24px",
          }}
        >

          {/* PASSED */}

          <div
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              padding: "26px 30px",
            }}
          >

            <div
              className="flex items-center"
              style={{
                gap: "12px",
              }}
            >

              <CheckCircle2
                size={24}
                className="text-green-600"
              />

              <div>

                <p className="text-sm text-[#52627a]">
                  Questions Passed
                </p>

                <p
                  className="text-2xl font-bold text-gray-900"
                  style={{
                    marginTop: "5px",
                  }}
                >
                  {passedQuestions}
                </p>

              </div>

            </div>

          </div>


          {/* FAILED */}

          <div
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              padding: "26px 30px",
            }}
          >

            <div
              className="flex items-center"
              style={{
                gap: "12px",
              }}
            >

              <XCircle
                size={24}
                className="text-red-500"
              />

              <div>

                <p className="text-sm text-[#52627a]">
                  Questions Not Passed
                </p>

                <p
                  className="text-2xl font-bold text-gray-900"
                  style={{
                    marginTop: "5px",
                  }}
                >
                  {failedQuestions}
                </p>

              </div>

            </div>

          </div>

        </section>


        {/* ===================================================
            QUESTION-WISE RESULTS
        =================================================== */}

        <section
          className="bg-white border border-gray-300 rounded-xl"
          style={{
            marginTop: "24px",
            padding: "32px 34px",
          }}
        >

          <div>

            <h2 className="text-xl font-bold text-gray-900">
              Question-wise Results
            </h2>

            <p
              className="text-sm text-[#52627a]"
              style={{
                marginTop: "8px",
              }}
            >
              Review your performance for each coding question.
            </p>

          </div>


          {/* QUESTIONS */}

          <div
            className="space-y-5"
            style={{
              marginTop: "24px",
            }}
          >

            {questions.map(
              (question, index) => {

                const obtainedMarks =
                  Number(
                    question.obtained_marks
                  );

                const marks =
                  Number(
                    question.marks
                  );

                const passed =
                  obtainedMarks > 0;


                return (
                  <div
                    key={question.question_id}
                    className="border border-gray-200 rounded-xl"
                    style={{
                      padding: "22px 24px",
                    }}
                  >

                    {/* TOP ROW */}

                    <div
                      className="flex flex-col lg:flex-row lg:items-center lg:justify-between"
                      style={{
                        gap: "18px",
                      }}
                    >

                      {/* QUESTION INFO */}

                      <div>

                        <div
                          className="flex items-start"
                          style={{
                            gap: "14px",
                          }}
                        >

                          <div
                            className={`flex items-center justify-center rounded-lg shrink-0 ${
                              passed
                                ? "bg-green-100"
                                : "bg-red-100"
                            }`}
                            style={{
                              width: "40px",
                              height: "40px",
                            }}
                          >

                            {passed ? (
                              <CheckCircle2
                                size={21}
                                className="text-green-600"
                              />
                            ) : (
                              <XCircle
                                size={21}
                                className="text-red-500"
                              />
                            )}

                          </div>


                          <div>

                            <p className="text-sm text-[#52627a]">
                              Question {index + 1}
                            </p>

                            <h3
                              className="text-lg font-semibold text-gray-900"
                              style={{
                                marginTop: "4px",
                              }}
                            >
                              {question.title}
                            </h3>

                          </div>

                        </div>

                      </div>


                      {/* SCORE */}

                      <div
                        className="lg:text-right"
                      >

                        <p className="text-sm text-[#52627a]">
                          Score
                        </p>

                        <p
                          className="text-xl font-bold text-gray-900"
                          style={{
                            marginTop: "4px",
                          }}
                        >
                          {question.obtained_marks}
                          {" / "}
                          {marks.toFixed(2)}
                        </p>

                      </div>

                    </div>


                    {/* DETAILS */}

                    <div
                      className="grid grid-cols-1 sm:grid-cols-2"
                      style={{
                        marginTop: "20px",
                        gap: "14px",
                      }}
                    >

                      {/* TEST CASES */}

                      <div
                        className="bg-gray-50 rounded-lg"
                        style={{
                          padding: "15px 18px",
                        }}
                      >

                        <p className="text-xs text-[#52627a]">
                          Test Cases Passed
                        </p>

                        <p
                          className="text-base font-semibold text-gray-900"
                          style={{
                            marginTop: "5px",
                          }}
                        >
                          {question.passed_test_cases}
                          {" / "}
                          {question.total_test_cases}
                        </p>

                      </div>


                      {/* MARKS */}

                      <div
                        className="bg-gray-50 rounded-lg"
                        style={{
                          padding: "15px 18px",
                        }}
                      >

                        <p className="text-xs text-[#52627a]">
                          Maximum Marks
                        </p>

                        <p
                          className="text-base font-semibold text-gray-900"
                          style={{
                            marginTop: "5px",
                          }}
                        >
                          {question.marks}
                        </p>

                      </div>

                    </div>

                  </div>
                );
              }
            )}

          </div>

        </section>


        {/* ===================================================
            BOTTOM ACTION
        =================================================== */}

        <div
          className="flex justify-center"
          style={{
            marginTop: "28px",
          }}
        >

          <button
            onClick={() =>
              navigate("/dashboard")
            }
            className="bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition flex items-center"
            style={{
              gap: "8px",
              padding: "14px 34px",
            }}
          >

            <ArrowLeft size={18} />

            Back to Dashboard

          </button>

        </div>

      </main>

    </div>
  );
}


export default CodingResult;