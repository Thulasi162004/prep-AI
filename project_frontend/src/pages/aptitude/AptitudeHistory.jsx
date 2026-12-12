import {
  ArrowLeft,
  CheckCircle,
  Clock3,
  FileText,
  RefreshCw,
  Trophy,
} from "lucide-react";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getAptitudeHistory,
  getAptitudeAssessment,
} from "../../api/aptitudeApi";


function AptitudeHistory() {
  const navigate = useNavigate();

  // =========================================================
  // STATE
  // =========================================================

  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [viewingResultId, setViewingResultId] =
    useState(null);


  // =========================================================
  // LOAD HISTORY
  // =========================================================

  const loadHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        await getAptitudeHistory();

      console.log(
        "Aptitude history:",
        response
      );

      /*
        Backend response:

        {
          history: [
            {
              assessment_id: 15,
              status: "COMPLETED",
              total_score: "1.00",
              percentage: "6.67",
              started_at: "...",
              ended_at: "...",
              created_at: "..."
            }
          ]
        }
      */

      const historyData =
        Array.isArray(response)
          ? response
          : response?.history || [];

      setHistory(historyData);

    } catch (error) {
      console.error(
        "Failed to load aptitude history:",
        error
      );

      setError(
        "Unable to load assessment history. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };


  // =========================================================
  // LOAD HISTORY WHEN PAGE OPENS
  // =========================================================

  useEffect(() => {
    loadHistory();
  }, []);


  // =========================================================
  // FORMAT DATE
  // =========================================================

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "—";
    }

    try {
      return new Date(
        dateValue
      ).toLocaleDateString(
        "en-IN",
        {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }
      );
    } catch {
      return "—";
    }
  };


  // =========================================================
  // FORMAT TIME
  // =========================================================

  const formatTime = (dateValue) => {
    if (!dateValue) {
      return "—";
    }

    try {
      return new Date(
        dateValue
      ).toLocaleTimeString(
        "en-IN",
        {
          hour: "2-digit",
          minute: "2-digit",
        }
      );
    } catch {
      return "—";
    }
  };


  // =========================================================
  // STATUS STYLE
  // =========================================================

  const getStatusStyle = (status) => {
    switch (status) {
      case "COMPLETED":
        return {
          backgroundColor: "#dcfce7",
          color: "#15803d",
        };

      case "ABANDONED":
        return {
          backgroundColor: "#fee2e2",
          color: "#dc2626",
        };

      case "IN_PROGRESS":
        return {
          backgroundColor: "#fef3c7",
          color: "#b45309",
        };

      default:
        return {
          backgroundColor: "#f3f4f6",
          color: "#4b5563",
        };
    }
  };


  // =========================================================
  // VIEW COMPLETE HISTORICAL RESULT
  // =========================================================

  const handleViewResult = async (
    assessmentId
  ) => {
    try {
      setViewingResultId(assessmentId);
      setError("");

      console.log(
        "Fetching assessment:",
        assessmentId
      );

      // -----------------------------------------------------
      // GET /aptitude/{assessment_id}
      // -----------------------------------------------------

      const assessment =
        await getAptitudeAssessment(
          assessmentId
        );

      console.log(
        "Assessment details:",
        assessment
      );


      // -----------------------------------------------------
      // FIND MATCHING HISTORY RECORD
      // -----------------------------------------------------

      const historyItem =
        history.find(
          (item) =>
            Number(item.assessment_id) ===
            Number(assessmentId)
        );


      // -----------------------------------------------------
      // QUESTIONS
      // -----------------------------------------------------

      const questions =
        Array.isArray(
          assessment?.questions
        )
          ? assessment.questions
          : [];


      // -----------------------------------------------------
      // TOTAL QUESTIONS
      // -----------------------------------------------------

      const totalQuestions =
        questions.length;


      // -----------------------------------------------------
      // TOTAL MARKS
      // -----------------------------------------------------

      const totalMarks =
        questions.reduce(
          (total, question) =>
            total +
            Number(question?.marks || 0),
          0
        );


      // -----------------------------------------------------
      // COMBINE HISTORY + ASSESSMENT DATA
      // -----------------------------------------------------

      const resultData = {
        assessment_id:
          assessment?.assessment_id ??
          assessmentId,

        duration:
          assessment?.duration ?? null,

        total_questions:
          totalQuestions,

        /*
          The history endpoint does not provide
          attempted_questions.
        */
        attempted_questions:
          null,

        /*
          The history endpoint does not provide
          correct_answers.
        */
        correct_answers:
          null,

        total_marks:
          totalMarks,

        /*
          History API provides total_score.
        */
        obtained_marks:
          Number(
            historyItem?.total_score || 0
          ),

        percentage:
          Number(
            historyItem?.percentage || 0
          ),

        status:
          historyItem?.status ||
          "COMPLETED",

        started_at:
          historyItem?.started_at ||
          null,

        ended_at:
          historyItem?.ended_at ||
          null,

        created_at:
          historyItem?.created_at ||
          null,
      };


      console.log(
        "Combined historical result:",
        resultData
      );


      // -----------------------------------------------------
      // STORE RESULT
      // -----------------------------------------------------

      sessionStorage.setItem(
        "aptitude_result",
        JSON.stringify(resultData)
      );


      // -----------------------------------------------------
      // OPEN RESULT PAGE
      // -----------------------------------------------------

      navigate(
        "/aptitude/result"
      );

    } catch (error) {
      console.error(
        "Failed to load assessment result:",
        error
      );

      setError(
        "Unable to load this assessment result. Please try again."
      );

    } finally {
      setViewingResultId(null);
    }
  };


  // =========================================================
  // LOADING SCREEN
  // =========================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f9fb]">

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
            Aptitude Assessment History
          </div>

        </header>


        {/* LOADING */}

        <main
          className="flex items-center justify-center"
          style={{
            minHeight:
              "calc(100vh - 64px)",
            padding: "40px",
          }}
        >

          <div
            className="bg-white border border-gray-300 rounded-xl text-center"
            style={{
              padding: "40px",
            }}
          >

            <RefreshCw
              className="animate-spin text-gray-500 mx-auto"
              style={{
                width: "28px",
                height: "28px",
              }}
            />


            <p
              className="font-semibold text-gray-900"
              style={{
                marginTop: "16px",
                fontSize: "17px",
              }}
            >
              Loading assessment history...
            </p>

          </div>

        </main>

      </div>
    );
  }


  // =========================================================
  // MAIN PAGE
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
          Aptitude Assessment History
        </div>

      </header>


      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main
        className="mx-auto"
        style={{
          maxWidth: "1100px",
          padding: "48px 34px 70px",
        }}
      >


        {/* =================================================
            PAGE HEADER
        ================================================= */}

        <section
          style={{
            marginBottom: "36px",
          }}
        >

          <button
            onClick={() =>
              navigate("/dashboard")
            }
            className="flex items-center text-gray-600 hover:text-gray-950 transition font-medium"
            style={{
              gap: "8px",
              fontSize: "14px",
              marginBottom: "24px",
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


          <h1
            className="font-serif font-bold text-gray-950"
            style={{
              fontSize: "42px",
              lineHeight: "1.15",
            }}
          >
            Assessment History
          </h1>


          <p
            className="text-gray-600"
            style={{
              marginTop: "12px",
              fontSize: "16px",
            }}
          >
            View your previous aptitude assessment
            attempts and performance.
          </p>

        </section>


        {/* =================================================
            ERROR
        ================================================= */}

        {error && (
          <section
            className="bg-white border border-red-200 rounded-xl"
            style={{
              padding: "28px",
              marginBottom: "24px",
            }}
          >

            <div
              className="bg-red-50 text-red-700 rounded-lg"
              style={{
                padding: "16px 18px",
              }}
            >
              {error}
            </div>


            <button
              onClick={loadHistory}
              className="bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition"
              style={{
                marginTop: "18px",
                padding: "11px 20px",
              }}
            >
              Try Again
            </button>

          </section>
        )}


        {/* =================================================
            EMPTY STATE
        ================================================= */}

        {!error &&
          history.length === 0 && (
            <section
              className="bg-white border border-gray-300 rounded-xl text-center"
              style={{
                padding: "60px 30px",
              }}
            >

              <div
                className="flex items-center justify-center rounded-full mx-auto"
                style={{
                  width: "64px",
                  height: "64px",
                  backgroundColor: "#dbeafe",
                }}
              >

                <FileText
                  className="text-blue-600"
                  style={{
                    width: "30px",
                    height: "30px",
                  }}
                />

              </div>


              <h2
                className="font-bold text-gray-900"
                style={{
                  marginTop: "18px",
                  fontSize: "22px",
                }}
              >
                No Assessments Yet
              </h2>


              <p
                className="text-gray-500"
                style={{
                  marginTop: "8px",
                  fontSize: "15px",
                }}
              >
                You haven't completed any aptitude
                assessments yet.
              </p>


              <button
                onClick={() =>
                  navigate(
                    "/aptitude/instructions"
                  )
                }
                className="bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition"
                style={{
                  marginTop: "24px",
                  padding: "12px 24px",
                }}
              >
                Start Assessment
              </button>

            </section>
          )}


        {/* =================================================
            HISTORY CONTENT
        ================================================= */}

        {!error &&
          history.length > 0 && (
            <section>


              {/* =================================================
                  SUMMARY CARDS
              ================================================= */}

              <div
                className="grid grid-cols-1 md:grid-cols-3"
                style={{
                  gap: "16px",
                  marginBottom: "24px",
                }}
              >


                {/* TOTAL ATTEMPTS */}

                <div
                  className="bg-white border border-gray-300 rounded-xl"
                  style={{
                    padding: "22px 24px",
                  }}
                >

                  <p
                    className="text-sm font-semibold text-[#52627a]"
                    style={{
                      letterSpacing:
                        "0.03em",
                    }}
                  >
                    TOTAL ATTEMPTS
                  </p>


                  <p
                    className="font-bold text-gray-900"
                    style={{
                      marginTop: "7px",
                      fontSize: "30px",
                    }}
                  >
                    {history.length}
                  </p>

                </div>


                {/* COMPLETED */}

                <div
                  className="bg-white border border-gray-300 rounded-xl"
                  style={{
                    padding: "22px 24px",
                  }}
                >

                  <p
                    className="text-sm font-semibold text-[#52627a]"
                    style={{
                      letterSpacing:
                        "0.03em",
                    }}
                  >
                    COMPLETED
                  </p>


                  <p
                    className="font-bold text-gray-900"
                    style={{
                      marginTop: "7px",
                      fontSize: "30px",
                    }}
                  >
                    {
                      history.filter(
                        (item) =>
                          item.status ===
                          "COMPLETED"
                      ).length
                    }
                  </p>

                </div>


                {/* BEST SCORE */}

                <div
                  className="bg-white border border-gray-300 rounded-xl"
                  style={{
                    padding: "22px 24px",
                  }}
                >

                  <p
                    className="text-sm font-semibold text-[#52627a]"
                    style={{
                      letterSpacing:
                        "0.03em",
                    }}
                  >
                    BEST SCORE
                  </p>


                  <p
                    className="font-bold text-gray-900"
                    style={{
                      marginTop: "7px",
                      fontSize: "30px",
                    }}
                  >
                    {Math.max(
                      ...history.map(
                        (item) =>
                          Number(
                            item.percentage ||
                              0
                          )
                      )
                    ).toFixed(2)}
                    %
                  </p>

                </div>

              </div>


              {/* =================================================
                  HISTORY LIST
              ================================================= */}

              <div
                className="flex flex-col"
                style={{
                  gap: "18px",
                }}
              >

                {history.map(
                  (item, index) => {

                    const statusStyle =
                      getStatusStyle(
                        item.status
                      );


                    return (
                      <article
                        key={
                          item.assessment_id ||
                          index
                        }
                        className="bg-white border border-gray-300 rounded-xl"
                        style={{
                          padding:
                            "28px 30px",
                        }}
                      >


                        {/* =========================
                            HEADER
                        ========================= */}

                        <div
                          className="flex items-start justify-between"
                        >

                          <div
                            className="flex items-center"
                            style={{
                              gap: "14px",
                            }}
                          >

                            <div
                              className="flex items-center justify-center rounded-xl"
                              style={{
                                width: "54px",
                                height: "54px",
                                backgroundColor:
                                  "#cfe0fb",
                              }}
                            >

                              <Trophy
                                className="text-blue-700"
                                style={{
                                  width: "26px",
                                  height: "26px",
                                }}
                              />

                            </div>


                            <div>

                              <h2
                                className="font-bold text-gray-900"
                                style={{
                                  fontSize:
                                    "20px",
                                }}
                              >
                                Aptitude Assessment
                              </h2>


                              <p
                                className="text-gray-500"
                                style={{
                                  marginTop:
                                    "4px",
                                  fontSize:
                                    "13px",
                                }}
                              >
                                Assessment ID: #
                                {
                                  item.assessment_id
                                }
                              </p>

                            </div>

                          </div>


                          {/* STATUS */}

                          <span
                            className="rounded-full font-semibold"
                            style={{
                              padding:
                                "6px 12px",
                              fontSize:
                                "12px",
                              backgroundColor:
                                statusStyle.backgroundColor,
                              color:
                                statusStyle.color,
                            }}
                          >
                            {item.status ||
                              "UNKNOWN"}
                          </span>

                        </div>


                        {/* =========================
                            DETAILS
                        ========================= */}

                        <div
                          className="border-t border-gray-200"
                          style={{
                            marginTop:
                              "24px",
                            paddingTop:
                              "24px",
                          }}
                        >

                          <div
                            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4"
                            style={{
                              gap: "14px",
                            }}
                          >


                            {/* PERCENTAGE */}

                            <div
                              className="bg-gray-50 rounded-lg"
                              style={{
                                padding:
                                  "16px",
                              }}
                            >

                              <p className="text-xs text-gray-500">
                                Percentage
                              </p>


                              <p
                                className="font-bold text-gray-900"
                                style={{
                                  marginTop:
                                    "5px",
                                  fontSize:
                                    "22px",
                                }}
                              >
                                {Number(
                                  item.percentage ||
                                    0
                                ).toFixed(2)}
                                %
                              </p>

                            </div>


                            {/* SCORE */}

                            <div
                              className="bg-gray-50 rounded-lg"
                              style={{
                                padding:
                                  "16px",
                              }}
                            >

                              <p className="text-xs text-gray-500">
                                Total Score
                              </p>


                              <p
                                className="font-bold text-gray-900"
                                style={{
                                  marginTop:
                                    "5px",
                                  fontSize:
                                    "22px",
                                }}
                              >
                                {Number(
                                  item.total_score ||
                                    0
                                ).toFixed(2)}
                              </p>

                            </div>


                            {/* STARTED */}

                            <div
                              className="bg-gray-50 rounded-lg"
                              style={{
                                padding:
                                  "16px",
                              }}
                            >

                              <p className="text-xs text-gray-500">
                                Started
                              </p>


                              <div
                                className="flex items-center text-gray-900"
                                style={{
                                  gap: "7px",
                                  marginTop:
                                    "5px",
                                }}
                              >

                                <Clock3
                                  style={{
                                    width:
                                      "16px",
                                    height:
                                      "16px",
                                  }}
                                />


                                <p
                                  className="font-semibold"
                                  style={{
                                    fontSize:
                                      "14px",
                                  }}
                                >
                                  {formatDate(
                                    item.started_at
                                  )}
                                </p>

                              </div>


                              <p
                                className="text-xs text-gray-500"
                                style={{
                                  marginTop:
                                    "3px",
                                }}
                              >
                                {formatTime(
                                  item.started_at
                                )}
                              </p>

                            </div>


                            {/* COMPLETED */}

                            <div
                              className="bg-gray-50 rounded-lg"
                              style={{
                                padding:
                                  "16px",
                              }}
                            >

                              <p className="text-xs text-gray-500">
                                Completed
                              </p>


                              <div
                                className="flex items-center text-gray-900"
                                style={{
                                  gap: "7px",
                                  marginTop:
                                    "5px",
                                }}
                              >

                                <CheckCircle
                                  className="text-green-600"
                                  style={{
                                    width:
                                      "16px",
                                    height:
                                      "16px",
                                  }}
                                />


                                <p
                                  className="font-semibold"
                                  style={{
                                    fontSize:
                                      "14px",
                                  }}
                                >
                                  {formatDate(
                                    item.ended_at
                                  )}
                                </p>

                              </div>


                              <p
                                className="text-xs text-gray-500"
                                style={{
                                  marginTop:
                                    "3px",
                                }}
                              >
                                {formatTime(
                                  item.ended_at
                                )}
                              </p>

                            </div>

                          </div>

                        </div>


                        {/* =========================
                            FOOTER
                        ========================= */}

                        <div
                          className="flex items-center justify-between"
                          style={{
                            marginTop:
                              "22px",
                            paddingTop:
                              "18px",
                            borderTop:
                              "1px solid #e5e7eb",
                          }}
                        >

                          <p className="text-sm text-gray-500">
                            Created{" "}
                            {formatDate(
                              item.created_at
                            )}
                          </p>


                          {/* VIEW RESULT */}

                          {item.status ===
                            "COMPLETED" && (

                            <button
                              onClick={() =>
                                handleViewResult(
                                  item.assessment_id
                                )
                              }
                              disabled={
                                viewingResultId ===
                                item.assessment_id
                              }
                              className="bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition"
                              style={{
                                padding:
                                  "10px 18px",
                                fontSize:
                                  "13px",
                                opacity:
                                  viewingResultId ===
                                  item.assessment_id
                                    ? 0.6
                                    : 1,
                              }}
                            >
                              {viewingResultId ===
                              item.assessment_id
                                ? "Loading..."
                                : "View Result"}
                            </button>

                          )}

                        </div>

                      </article>
                    );
                  }
                )}

              </div>

            </section>
          )}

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


export default AptitudeHistory;