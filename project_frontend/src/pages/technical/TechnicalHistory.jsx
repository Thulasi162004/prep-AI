import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  Clock3,
  FileText,
  History,
  Trophy,
} from "lucide-react";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getTechnicalHistory,
} from "../../api/technicalApi";


function TechnicalHistory() {
  const navigate = useNavigate();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // =========================================================
  // LOAD HISTORY
  // =========================================================

  useEffect(() => {
    const loadHistory = async () => {
      try {
        setLoading(true);
        setError("");

        const response =
          await getTechnicalHistory();

        setHistory(
          response?.history || []
        );
      } catch (error) {
        console.error(
          "Failed to load technical history:",
          error
        );

        setError(
          "Unable to load technical assessment history."
        );
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, []);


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
        return technology || "Technical";
    }
  };


  // =========================================================
  // STATUS
  // =========================================================

  const getStatusLabel = (
    status
  ) => {
    if (!status) {
      return "Unknown";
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
  // STATUS STYLE
  // =========================================================

  const getStatusStyle = (
    status
  ) => {
    const normalized =
      String(status || "")
        .toUpperCase();

    if (
      normalized === "COMPLETED"
    ) {
      return {
        backgroundColor:
          "#dcfce7",
        color: "#166534",
      };
    }

    if (
      normalized === "ABANDONED"
    ) {
      return {
        backgroundColor:
          "#fee2e2",
        color: "#991b1b",
      };
    }

    if (
      normalized === "IN_PROGRESS"
    ) {
      return {
        backgroundColor:
          "#dceaff",
        color: "#1d4ed8",
      };
    }

    return {
      backgroundColor:
        "#f3f4f6",
      color: "#4b5563",
    };
  };


  // =========================================================
  // FORMAT DATE
  // =========================================================

  const formatDate = (
    dateValue
  ) => {
    if (!dateValue) {
      return "—";
    }

    const date =
      new Date(dateValue);

    if (Number.isNaN(
      date.getTime()
    )) {
      return "—";
    }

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

  const formatTime = (
    dateValue
  ) => {
    if (!dateValue) {
      return "—";
    }

    const date =
      new Date(dateValue);

    if (Number.isNaN(
      date.getTime()
    )) {
      return "—";
    }

    return date.toLocaleTimeString(
      "en-IN",
      {
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  };


  // =========================================================
  // VIEW REVIEW
  // =========================================================

  const handleViewReview = (
    assessmentId
  ) => {
    navigate(
      `/technical/history/${assessmentId}`
    );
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


        {/* PAGE TITLE */}

        <div
          className="flex items-center text-gray-600"
          style={{
            gap: "8px",
            fontSize: "14px",
          }}
        >
          <History
            style={{
              width: "18px",
              height: "18px",
            }}
          />

          Technical Assessment History
        </div>


        {/* DASHBOARD */}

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
          <ArrowLeft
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
            "40px 34px 70px",
        }}
      >

        {/* ===================================================
            PAGE HEADER
        =================================================== */}

        <div
          style={{
            marginBottom: "28px",
          }}
        >

          <h1
            className="font-bold text-gray-950"
            style={{
              fontSize: "32px",
              lineHeight: "1.2",
            }}
          >
            Technical Assessment History
          </h1>

          <p
            className="text-gray-500"
            style={{
              marginTop: "9px",
              fontSize: "15px",
            }}
          >
            View your previous technical
            assessment attempts and review
            your answers.
          </p>

        </div>


        {/* ===================================================
            LOADING
        =================================================== */}

        {loading && (
          <div
            className="bg-white border border-gray-300 rounded-xl text-center"
            style={{
              padding: "50px",
            }}
          >

            <p
              className="font-semibold text-gray-900"
              style={{
                fontSize: "16px",
              }}
            >
              Loading history...
            </p>

            <p
              className="text-gray-500"
              style={{
                marginTop: "8px",
                fontSize: "13px",
              }}
            >
              Please wait.
            </p>

          </div>
        )}


        {/* ===================================================
            ERROR
        =================================================== */}

        {!loading && error && (
          <div
            className="bg-red-50 border border-red-200 rounded-xl text-red-700"
            style={{
              padding:
                "18px 20px",
              fontSize: "14px",
            }}
          >
            {error}
          </div>
        )}


        {/* ===================================================
            EMPTY STATE
        =================================================== */}

        {!loading &&
          !error &&
          history.length === 0 && (
            <div
              className="bg-white border border-gray-300 rounded-xl text-center"
              style={{
                padding:
                  "60px 40px",
              }}
            >

              <div
                className="mx-auto flex items-center justify-center rounded-full"
                style={{
                  width: "70px",
                  height: "70px",
                  backgroundColor:
                    "#dceaff",
                }}
              >
                <FileText
                  className="text-blue-700"
                  style={{
                    width: "32px",
                    height: "32px",
                  }}
                />
              </div>

              <h2
                className="font-bold text-gray-950"
                style={{
                  marginTop: "20px",
                  fontSize: "22px",
                }}
              >
                No Technical Assessments Yet
              </h2>

              <p
                className="text-gray-500"
                style={{
                  marginTop: "8px",
                  fontSize: "14px",
                }}
              >
                Complete your first technical
                assessment to see your history
                here.
              </p>

              <button
                onClick={() =>
                  navigate(
                    "/technical/instructions"
                  )
                }
                className="bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition"
                style={{
                  marginTop: "24px",
                  padding:
                    "12px 24px",
                }}
              >
                Start Technical Assessment
              </button>

            </div>
          )}


        {/* ===================================================
            HISTORY LIST
        =================================================== */}

        {!loading &&
          !error &&
          history.length > 0 && (
            <div
              className="flex flex-col"
              style={{
                gap: "16px",
              }}
            >

              {history.map(
                (item) => {
                  const percentage =
                    Number(
                      item.percentage || 0
                    );

                  const statusStyle =
                    getStatusStyle(
                      item.status
                    );

                  return (
                    <div
                      key={
                        item.assessment_id
                      }
                      className="bg-white border border-gray-300 rounded-xl hover:border-gray-400 transition"
                      style={{
                        padding:
                          "24px 28px",
                      }}
                    >

                      <div
                        className="flex flex-col lg:flex-row lg:items-center lg:justify-between"
                        style={{
                          gap: "24px",
                        }}
                      >

                        {/* LEFT */}

                        <div
                          className="flex items-start"
                          style={{
                            gap: "16px",
                          }}
                        >

                          <div
                            className="flex items-center justify-center rounded-xl shrink-0"
                            style={{
                              width:
                                "48px",
                              height:
                                "48px",
                              backgroundColor:
                                "#dceaff",
                            }}
                          >
                            <Trophy
                              className="text-blue-700"
                              style={{
                                width:
                                  "23px",
                                height:
                                  "23px",
                              }}
                            />
                          </div>


                          <div>

                            <div
                              className="flex items-center flex-wrap"
                              style={{
                                gap: "10px",
                              }}
                            >

                              <h2
                                className="font-bold text-gray-950"
                                style={{
                                  fontSize:
                                    "18px",
                                }}
                              >
                                {getTechnologyName(
                                  item.technology
                                )}
                              </h2>

                              <span
                                className="rounded-full font-semibold"
                                style={{
                                  padding:
                                    "5px 10px",
                                  fontSize:
                                    "11px",
                                  ...statusStyle,
                                }}
                              >
                                {getStatusLabel(
                                  item.status
                                )}
                              </span>

                            </div>


                            <p
                              className="text-gray-500"
                              style={{
                                marginTop:
                                  "6px",
                                fontSize:
                                  "13px",
                              }}
                            >
                              Assessment #
                              {
                                item.assessment_id
                              }
                            </p>


                            <div
                              className="flex flex-wrap items-center text-gray-500"
                              style={{
                                gap:
                                  "18px",
                                marginTop:
                                  "10px",
                                fontSize:
                                  "12px",
                              }}
                            >

                              <span
                                className="flex items-center"
                                style={{
                                  gap:
                                    "5px",
                                }}
                              >
                                <CalendarDays
                                  style={{
                                    width:
                                      "14px",
                                    height:
                                      "14px",
                                  }}
                                />

                                {formatDate(
                                  item.created_at
                                )}
                              </span>


                              {item.started_at && (
                                <span
                                  className="flex items-center"
                                  style={{
                                    gap:
                                      "5px",
                                  }}
                                >
                                  <Clock3
                                    style={{
                                      width:
                                        "14px",
                                      height:
                                        "14px",
                                    }}
                                  />

                                  {formatTime(
                                    item.started_at
                                  )}
                                </span>
                              )}

                            </div>

                          </div>

                        </div>


                        {/* SCORE */}

                        <div
                          className="flex items-center"
                          style={{
                            gap: "32px",
                          }}
                        >

                          <div
                            className="text-center"
                          >
                            <p
                              className="text-gray-500"
                              style={{
                                fontSize:
                                  "11px",
                              }}
                            >
                              Score
                            </p>

                            <p
                              className="font-bold text-gray-950"
                              style={{
                                marginTop:
                                  "3px",
                                fontSize:
                                  "20px",
                              }}
                            >
                              {item.total_score ??
                                "—"}
                            </p>
                          </div>


                          <div
                            className="text-center"
                          >
                            <p
                              className="text-gray-500"
                              style={{
                                fontSize:
                                  "11px",
                              }}
                            >
                              Percentage
                            </p>

                            <p
                              className="font-bold text-blue-700"
                              style={{
                                marginTop:
                                  "3px",
                                fontSize:
                                  "20px",
                              }}
                            >
                              {item.percentage !==
                              null &&
                              item.percentage !==
                                undefined
                                ? `${percentage.toFixed(
                                    1
                                  )}%`
                                : "—"}
                            </p>
                          </div>


                          {/* VIEW */}

                          <button
                            onClick={() =>
                              handleViewReview(
                                item.assessment_id
                              )
                            }
                            className="flex items-center bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition"
                            style={{
                              gap: "6px",
                              padding:
                                "11px 16px",
                              fontSize:
                                "13px",
                            }}
                          >
                            View

                            <ChevronRight
                              style={{
                                width:
                                  "17px",
                                height:
                                  "17px",
                              }}
                            />
                          </button>

                        </div>

                      </div>

                    </div>
                  );
                }
              )}

            </div>
          )}

      </main>

    </div>
  );
}

export default TechnicalHistory;