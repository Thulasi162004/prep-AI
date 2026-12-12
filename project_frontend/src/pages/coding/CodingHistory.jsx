import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  Code2,
  Eye,
  CheckCircle2,
  XCircle,
  Clock3,
  CalendarDays,
} from "lucide-react";

import { getCodingHistory } from "../../api/codingApi";


// =========================================================
// CODING HISTORY
// =========================================================

function CodingHistory() {
  const navigate = useNavigate();


  // =========================================================
  // STATE
  // =========================================================

  const [history, setHistory] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");


  // =========================================================
  // LOAD HISTORY
  // =========================================================

  useEffect(() => {

    const loadHistory = async () => {

      try {

        setLoading(true);
        setError("");


        const data =
          await getCodingHistory();


        console.log(
          "Coding history response:",
          data
        );


        setHistory(
          data?.history || []
        );


      } catch (err) {

        console.error(
          "Failed to load coding history:",
          err
        );


        setError(
          err?.response?.data?.detail ||
          "Unable to load coding history."
        );


      } finally {

        setLoading(false);

      }

    };


    loadHistory();

  }, []);


  // =========================================================
  // FORMAT DATE
  // =========================================================

  const formatDate = (dateString) => {

    if (!dateString) {
      return "--";
    }


    const date =
      new Date(dateString);


    return date.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );

  };


  // =========================================================
  // FORMAT TIME
  // =========================================================

  const formatTime = (dateString) => {

    if (!dateString) {
      return "--";
    }


    const date =
      new Date(dateString);


    return date.toLocaleTimeString(
      "en-IN",
      {
        hour: "2-digit",
        minute: "2-digit",
      }
    );

  };


  // =========================================================
  // STATUS
  // =========================================================

  const isCompleted = (status) =>
    status === "COMPLETED";


  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {

    return (
      <div className="min-h-screen bg-[#f8fafc]">

        <main
          style={{
            paddingLeft:
              "clamp(20px, 4vw, 40px)",

            paddingRight:
              "clamp(20px, 4vw, 40px)",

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
              Loading coding history...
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
            paddingLeft:
              "clamp(20px, 4vw, 40px)",

            paddingRight:
              "clamp(20px, 4vw, 40px)",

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
              Unable to Load History
            </h2>


            <p
              className="text-red-600"
              style={{
                marginTop: "12px",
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
                padding:
                  "13px 24px",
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
  // MAIN UI
  // =========================================================

  return (
    <div className="min-h-screen bg-[#f8fafc] text-gray-900">


      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="bg-white border-b border-gray-200">

        <div
          style={{
            paddingLeft:
              "clamp(20px, 4vw, 40px)",

            paddingRight:
              "clamp(20px, 4vw, 40px)",

            paddingTop: "22px",
            paddingBottom: "22px",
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
                backgroundColor:
                  "#cfe0fb",
              }}
            >

              <Code2
                size={27}
                className="text-[#52627a]"
              />

            </div>


            <div>

              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                Coding History
              </h1>

              <p
                className="text-[#52627a]"
                style={{
                  marginTop: "4px",
                }}
              >
                View your previous coding assessments and results.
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
          paddingLeft:
            "clamp(20px, 4vw, 40px)",

          paddingRight:
            "clamp(20px, 4vw, 40px)",

          paddingTop: "40px",
          paddingBottom: "40px",
        }}
      >


        {/* ===================================================
            BACK
        =================================================== */}

        <button
          onClick={() =>
            navigate("/dashboard")
          }
          className="flex items-center text-gray-600 hover:text-gray-900 transition"
          style={{
            gap: "8px",
            marginBottom: "24px",
          }}
        >

          <ArrowLeft size={18} />

          Back to Dashboard

        </button>


        {/* ===================================================
            HISTORY CARD
        =================================================== */}

        <section
          className="bg-white border border-gray-300 rounded-xl"
          style={{
            padding: "32px 34px",
          }}
        >

          <div>

            <h2 className="text-xl font-bold text-gray-900">
              Assessment History
            </h2>

            <p
              className="text-sm text-[#52627a]"
              style={{
                marginTop: "7px",
              }}
            >
              Your previous coding assessment attempts.
            </p>

          </div>


          {/* =================================================
              EMPTY STATE
          ================================================= */}

          {history.length === 0 ? (

            <div
              className="text-center border border-dashed border-gray-300 rounded-xl"
              style={{
                marginTop: "26px",
                padding: "42px",
              }}
            >

              <Code2
                size={38}
                className="mx-auto text-gray-400"
              />

              <p
                className="font-semibold text-gray-900"
                style={{
                  marginTop: "14px",
                }}
              >
                No Coding Assessments Yet
              </p>

              <p
                className="text-sm text-gray-500"
                style={{
                  marginTop: "6px",
                }}
              >
                Your completed assessments will appear here.
              </p>

            </div>

          ) : (

            /* =================================================
               HISTORY LIST
            ================================================= */

            <div
              className="space-y-5"
              style={{
                marginTop: "26px",
              }}
            >

              {history.map(
                (item) => {

                  const completed =
                    isCompleted(
                      item.status
                    );


                  return (
                    <div
                      key={
                        item.assessment_id
                      }
                      className="border border-gray-200 rounded-xl"
                      style={{
                        padding:
                          "24px",
                      }}
                    >

                      {/* =======================================
                          TOP
                      ======================================= */}

                      <div
                        className="flex flex-col lg:flex-row lg:items-center lg:justify-between"
                        style={{
                          gap: "20px",
                        }}
                      >

                        {/* LEFT */}

                        <div>

                          <div
                            className="flex items-center"
                            style={{
                              gap: "12px",
                            }}
                          >

                            <div
                              className="flex items-center justify-center rounded-lg"
                              style={{
                                width: "42px",
                                height: "42px",
                                backgroundColor:
                                  completed
                                    ? "#dcfce7"
                                    : "#fee2e2",
                              }}
                            >

                              {completed ? (

                                <CheckCircle2
                                  size={22}
                                  className="text-green-600"
                                />

                              ) : (

                                <XCircle
                                  size={22}
                                  className="text-red-500"
                                />

                              )}

                            </div>


                            <div>

                              <p className="text-sm text-[#52627a]">
                                Assessment
                              </p>

                              <h3
                                className="text-lg font-semibold text-gray-900"
                                style={{
                                  marginTop:
                                    "2px",
                                }}
                              >
                                #{item.assessment_id}
                              </h3>

                            </div>

                          </div>

                        </div>


                        {/* STATUS */}

                        <div>

                          <span
                            className={`inline-flex items-center rounded-full text-sm font-semibold ${
                              completed
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                            style={{
                              padding:
                                "7px 14px",
                            }}
                          >
                            {item.status}
                          </span>

                        </div>

                      </div>


                      {/* =======================================
                          DETAILS
                      ======================================= */}

                      <div
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
                        style={{
                          marginTop: "22px",
                          gap: "14px",
                        }}
                      >

                        {/* LANGUAGE */}

                        <div
                          className="bg-gray-50 rounded-lg"
                          style={{
                            padding:
                              "15px 18px",
                          }}
                        >

                          <div
                            className="flex items-center"
                            style={{
                              gap: "7px",
                            }}
                          >

                            <Code2
                              size={16}
                              className="text-[#52627a]"
                            />

                            <p className="text-xs text-[#52627a]">
                              Language
                            </p>

                          </div>

                          <p
                            className="font-semibold text-gray-900"
                            style={{
                              marginTop:
                                "6px",
                            }}
                          >
                            {item.language ||
                              "--"}
                          </p>

                        </div>


                        {/* SCORE */}

                        <div
                          className="bg-gray-50 rounded-lg"
                          style={{
                            padding:
                              "15px 18px",
                          }}
                        >

                          <p className="text-xs text-[#52627a]">
                            Score
                          </p>

                          <p
                            className="font-semibold text-gray-900"
                            style={{
                              marginTop:
                                "6px",
                            }}
                          >
                            {item.total_score ??
                              "--"}
                          </p>

                        </div>


                        {/* PERCENTAGE */}

                        <div
                          className="bg-gray-50 rounded-lg"
                          style={{
                            padding:
                              "15px 18px",
                          }}
                        >

                          <p className="text-xs text-[#52627a]">
                            Percentage
                          </p>

                          <p
                            className="font-semibold text-gray-900"
                            style={{
                              marginTop:
                                "6px",
                            }}
                          >
                            {item.percentage !==
                            null
                              ? `${item.percentage}%`
                              : "--"}
                          </p>

                        </div>


                        {/* DATE */}

                        <div
                          className="bg-gray-50 rounded-lg"
                          style={{
                            padding:
                              "15px 18px",
                          }}
                        >

                          <div
                            className="flex items-center"
                            style={{
                              gap: "7px",
                            }}
                          >

                            <CalendarDays
                              size={16}
                              className="text-[#52627a]"
                            />

                            <p className="text-xs text-[#52627a]">
                              Date
                            </p>

                          </div>

                          <p
                            className="font-semibold text-gray-900"
                            style={{
                              marginTop:
                                "6px",
                            }}
                          >
                            {formatDate(
                              item.started_at
                            )}
                          </p>

                        </div>

                      </div>


                      {/* =======================================
                          FOOTER
                      ======================================= */}

                      <div
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between"
                        style={{
                          marginTop: "20px",
                          gap: "14px",
                        }}
                      >

                        <div
                          className="flex items-center text-sm text-[#52627a]"
                          style={{
                            gap: "7px",
                          }}
                        >

                          <Clock3 size={16} />

                          {formatTime(
                            item.started_at
                          )}

                        </div>


                        {completed && (

                          <button
                            onClick={() =>
                              navigate(
                                `/coding/result/${item.assessment_id}`
                              )
                            }
                            className="bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition flex items-center justify-center"
                            style={{
                              gap: "8px",
                              padding:
                                "11px 20px",
                            }}
                          >

                            <Eye size={17} />

                            View Result

                          </button>

                        )}

                      </div>

                    </div>
                  );
                }
              )}

            </div>

          )}

        </section>

      </main>

    </div>
  );
}


export default CodingHistory;