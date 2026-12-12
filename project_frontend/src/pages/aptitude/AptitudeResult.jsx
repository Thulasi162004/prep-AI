import {
  ArrowLeft,
  CheckCircle,
  History,
  Home,
  RotateCcw,
  Trophy,
} from "lucide-react";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";


function AptitudeResult() {
  const navigate = useNavigate();

  // =========================================================
  // RESULT STATE
  // =========================================================

  const [result, setResult] = useState(null);


  // =========================================================
  // LOAD RESULT
  // =========================================================

  useEffect(() => {
    try {
      const storedResult =
        sessionStorage.getItem(
          "aptitude_result"
        );

      if (!storedResult) {
        navigate("/dashboard");
        return;
      }

      const resultData =
        JSON.parse(storedResult);

      setResult(resultData);

    } catch (error) {
      console.error(
        "Failed to load aptitude result:",
        error
      );

      navigate("/dashboard");
    }
  }, [navigate]);


  // =========================================================
  // LOADING
  // =========================================================

  if (!result) {
    return (
      <div className="min-h-screen bg-[#f8f9fb] flex items-center justify-center">

        <div
          className="bg-white border border-gray-300 rounded-xl text-center"
          style={{
            padding: "40px",
          }}
        >

          <p
            className="font-semibold text-gray-900"
            style={{
              fontSize: "18px",
            }}
          >
            Loading result...
          </p>

        </div>

      </div>
    );
  }


  // =========================================================
  // RESULT VALUES
  // =========================================================

  const totalQuestions =
    result.total_questions ?? 0;

  const attemptedQuestions =
    result.attempted_questions ?? 0;

  const correctAnswers =
    result.correct_answers ?? 0;

  const totalMarks =
    result.total_marks ?? 0;

  const obtainedMarks =
    result.obtained_marks ??
    result.total_score ??
    0;

  const percentage =
    Number(result.percentage ?? 0);

  const status =
    result.status || "COMPLETED";


  // =========================================================
  // PERFORMANCE MESSAGE
  // =========================================================

  const getPerformanceMessage = () => {

    if (percentage >= 80) {
      return "Excellent performance! Keep up the great work.";
    }

    if (percentage >= 60) {
      return "Good performance! A little more practice can make it even better.";
    }

    if (percentage >= 40) {
      return "You're making progress. Keep practicing to improve your score.";
    }

    return "Keep practicing. Every attempt helps you improve.";
  };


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

        {/* LOGO */}

        <div
          className="font-bold text-gray-950"
          style={{
            fontSize: "24px",
          }}
        >
          PREP.AI
        </div>


        {/* STATUS */}

        <div
          className="flex items-center"
          style={{
            gap: "8px",
          }}
        >

          <CheckCircle
            className="text-green-600"
            style={{
              width: "18px",
              height: "18px",
            }}
          />

          <span
            className="font-medium text-gray-600"
            style={{
              fontSize: "14px",
            }}
          >
            Assessment Completed
          </span>

        </div>

      </header>


      {/* =====================================================
          MAIN
      ===================================================== */}

      <main
        className="mx-auto"
        style={{
          maxWidth: "1100px",
          padding: "48px 34px 70px",
        }}
      >

        {/* =================================================
            BACK TO DASHBOARD
        ================================================= */}

        <button
          onClick={() =>
            navigate("/dashboard")
          }
          className="flex items-center text-gray-600 hover:text-gray-950 transition font-medium"
          style={{
            gap: "8px",
            fontSize: "14px",
            marginBottom: "28px",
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


        {/* =================================================
            RESULT HEADER
        ================================================= */}

        <section
          className="bg-white border border-gray-300 rounded-xl text-center"
          style={{
            padding: "42px 30px",
          }}
        >

          {/* TROPHY */}

          <div
            className="flex items-center justify-center rounded-full mx-auto"
            style={{
              width: "76px",
              height: "76px",
              backgroundColor: "#dbeafe",
            }}
          >

            <Trophy
              className="text-blue-700"
              style={{
                width: "38px",
                height: "38px",
              }}
            />

          </div>


          {/* TITLE */}

          <h1
            className="font-bold text-gray-950"
            style={{
              fontSize: "38px",
              lineHeight: "1.2",
              marginTop: "22px",
            }}
          >
            Assessment Completed
          </h1>


          {/* MESSAGE */}

          <p
            className="text-gray-600 mx-auto"
            style={{
              maxWidth: "650px",
              marginTop: "10px",
              fontSize: "16px",
              lineHeight: "1.6",
            }}
          >
            {getPerformanceMessage()}
          </p>


          {/* SCORE */}

          <div
            style={{
              marginTop: "28px",
            }}
          >

            <p
              className="font-bold text-gray-950"
              style={{
                fontSize: "56px",
                lineHeight: "1",
              }}
            >
              {percentage.toFixed(2)}%
            </p>

            <p
              className="text-gray-500"
              style={{
                marginTop: "8px",
                fontSize: "14px",
              }}
            >
              Overall Score
            </p>

          </div>


          {/* STATUS */}

          <div
            className="inline-flex items-center rounded-full"
            style={{
              marginTop: "18px",
              padding: "7px 14px",
              backgroundColor:
                status === "COMPLETED"
                  ? "#dcfce7"
                  : "#f3f4f6",
              color:
                status === "COMPLETED"
                  ? "#15803d"
                  : "#4b5563",
              fontSize: "12px",
              fontWeight: "600",
            }}
          >
            {status}
          </div>

        </section>


        {/* =================================================
            STATISTICS
        ================================================= */}

        <section
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
          style={{
            marginTop: "24px",
            gap: "18px",
          }}
        >

          {/* TOTAL QUESTIONS */}

          <div
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              padding: "24px",
            }}
          >

            <p
              className="text-sm font-semibold text-[#52627a]"
              style={{
                letterSpacing:
                  "0.03em",
              }}
            >
              TOTAL QUESTIONS
            </p>

            <p
              className="font-bold text-gray-900"
              style={{
                marginTop: "8px",
                fontSize: "32px",
              }}
            >
              {totalQuestions}
            </p>

          </div>


          {/* ATTEMPTED */}

          <div
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              padding: "24px",
            }}
          >

            <p
              className="text-sm font-semibold text-[#52627a]"
              style={{
                letterSpacing:
                  "0.03em",
              }}
            >
              ATTEMPTED
            </p>

            <p
              className="font-bold text-gray-900"
              style={{
                marginTop: "8px",
                fontSize: "32px",
              }}
            >
              {attemptedQuestions}
            </p>

          </div>


          {/* CORRECT */}

          <div
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              padding: "24px",
            }}
          >

            <p
              className="text-sm font-semibold text-[#52627a]"
              style={{
                letterSpacing:
                  "0.03em",
              }}
            >
              CORRECT ANSWERS
            </p>

            <p
              className="font-bold text-green-600"
              style={{
                marginTop: "8px",
                fontSize: "32px",
              }}
            >
              {correctAnswers}
            </p>

          </div>


          {/* MARKS */}

          <div
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              padding: "24px",
            }}
          >

            <p
              className="text-sm font-semibold text-[#52627a]"
              style={{
                letterSpacing:
                  "0.03em",
              }}
            >
              MARKS
            </p>

            <p
              className="font-bold text-gray-900"
              style={{
                marginTop: "8px",
                fontSize: "32px",
              }}
            >
              {obtainedMarks}
              <span
                className="text-gray-400"
                style={{
                  fontSize: "20px",
                }}
              >
                {" "}
                / {totalMarks}
              </span>
            </p>

          </div>

        </section>


        {/* =================================================
            PERFORMANCE DETAILS
        ================================================= */}

        <section
          className="bg-white border border-gray-300 rounded-xl"
          style={{
            marginTop: "24px",
            padding: "30px 32px",
          }}
        >

          <h2
            className="font-bold text-gray-900"
            style={{
              fontSize: "22px",
            }}
          >
            Performance Summary
          </h2>


          <p
            className="text-gray-600"
            style={{
              marginTop: "8px",
              fontSize: "15px",
              lineHeight: "1.6",
            }}
          >
            Here's a summary of your aptitude
            assessment performance.
          </p>


          {/* SUMMARY ROWS */}

          <div
            className="grid grid-cols-1 md:grid-cols-2"
            style={{
              marginTop: "24px",
              gap: "14px",
            }}
          >

            {/* Assessment ID */}

            <div
              className="bg-gray-50 rounded-lg flex items-center justify-between"
              style={{
                padding: "16px 18px",
              }}
            >

              <span
                className="text-gray-500"
                style={{
                  fontSize: "14px",
                }}
              >
                Assessment ID
              </span>

              <span
                className="font-semibold text-gray-900"
                style={{
                  fontSize: "14px",
                }}
              >
                #{result.assessment_id || "—"}
              </span>

            </div>


            {/* Percentage */}

            <div
              className="bg-gray-50 rounded-lg flex items-center justify-between"
              style={{
                padding: "16px 18px",
              }}
            >

              <span
                className="text-gray-500"
                style={{
                  fontSize: "14px",
                }}
              >
                Percentage
              </span>

              <span
                className="font-semibold text-gray-900"
                style={{
                  fontSize: "14px",
                }}
              >
                {percentage.toFixed(2)}%
              </span>

            </div>


            {/* Total Questions */}

            <div
              className="bg-gray-50 rounded-lg flex items-center justify-between"
              style={{
                padding: "16px 18px",
              }}
            >

              <span
                className="text-gray-500"
                style={{
                  fontSize: "14px",
                }}
              >
                Questions
              </span>

              <span
                className="font-semibold text-gray-900"
                style={{
                  fontSize: "14px",
                }}
              >
                {totalQuestions}
              </span>

            </div>


            {/* Attempted */}

            <div
              className="bg-gray-50 rounded-lg flex items-center justify-between"
              style={{
                padding: "16px 18px",
              }}
            >

              <span
                className="text-gray-500"
                style={{
                  fontSize: "14px",
                }}
              >
                Attempted
              </span>

              <span
                className="font-semibold text-gray-900"
                style={{
                  fontSize: "14px",
                }}
              >
                {attemptedQuestions}
              </span>

            </div>


            {/* Correct */}

            <div
              className="bg-gray-50 rounded-lg flex items-center justify-between"
              style={{
                padding: "16px 18px",
              }}
            >

              <span
                className="text-gray-500"
                style={{
                  fontSize: "14px",
                }}
              >
                Correct Answers
              </span>

              <span
                className="font-semibold text-green-600"
                style={{
                  fontSize: "14px",
                }}
              >
                {correctAnswers}
              </span>

            </div>


            {/* Status */}

            <div
              className="bg-gray-50 rounded-lg flex items-center justify-between"
              style={{
                padding: "16px 18px",
              }}
            >

              <span
                className="text-gray-500"
                style={{
                  fontSize: "14px",
                }}
              >
                Status
              </span>

              <span
                className="font-semibold text-green-600"
                style={{
                  fontSize: "14px",
                }}
              >
                {status}
              </span>

            </div>

          </div>

        </section>


        {/* =================================================
            ACTION BUTTONS
        ================================================= */}

        <section
          className="flex flex-col sm:flex-row justify-center"
          style={{
            gap: "14px",
            marginTop: "30px",
          }}
        >

          {/* DASHBOARD */}

          <button
            onClick={() =>
              navigate("/dashboard")
            }
            className="bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition flex items-center justify-center"
            style={{
              padding: "13px 24px",
              gap: "8px",
            }}
          >

            <Home
              style={{
                width: "18px",
                height: "18px",
              }}
            />

            Back to Dashboard

          </button>


          {/* HISTORY */}

          <button
            onClick={() =>
              navigate(
                "/aptitude/history"
              )
            }
            className="bg-white border border-gray-300 text-gray-900 rounded-lg font-semibold hover:bg-gray-50 transition flex items-center justify-center"
            style={{
              padding: "13px 24px",
              gap: "8px",
            }}
          >

            <History
              style={{
                width: "18px",
                height: "18px",
              }}
            />

            View Assessment History

          </button>


          {/* RETAKE */}

          <button
            onClick={() => {

              sessionStorage.removeItem(
                "aptitude_result"
              );

              navigate(
                "/aptitude/instructions"
              );

            }}
            className="bg-white border border-gray-300 text-gray-900 rounded-lg font-semibold hover:bg-gray-50 transition flex items-center justify-center"
            style={{
              padding: "13px 24px",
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

        </section>


        {/* =================================================
            FOOTER NOTE
        ================================================= */}

        <div
          className="text-center text-gray-500"
          style={{
            marginTop: "28px",
            fontSize: "13px",
          }}
        >
          Your assessment result has been saved
          to your assessment history.
        </div>

      </main>


      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer
        className="bg-white border-t border-gray-300"
        style={{
          padding: "20px 34px",
        }}
      >

        <div
          className="mx-auto flex items-center justify-between"
          style={{
            maxWidth: "1100px",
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
            className="text-gray-500"
            style={{
              fontSize: "13px",
            }}
          >
            © 2024 PREP.AI Assessment Systems.
            All rights reserved.
          </div>

        </div>

      </footer>

    </div>
  );
}

export default AptitudeResult;