import {
  Bell,
  CircleHelp,
  ChevronDown,
  LayoutDashboard,
  History,
  Settings,
} from "lucide-react";

import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

import { getAptitudeHistory } from "../../api/aptitudeApi";
import { getTechnicalHistory } from "../../api/technicalApi";


function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();


  // =========================================================
  // HISTORY
  // =========================================================

  const [historyOpen, setHistoryOpen] =
    useState(true);

  const [showAssessmentHistory, setShowAssessmentHistory] =
    useState(false);

  const [showTechnicalHistory, setShowTechnicalHistory] =
    useState(false);


  // =========================================================
  // APTITUDE HISTORY
  // =========================================================

  const [aptitudeHistory, setAptitudeHistory] =
    useState([]);

  const [historyLoading, setHistoryLoading] =
    useState(false);

  const [historyError, setHistoryError] =
    useState("");


  // =========================================================
  // TECHNICAL HISTORY
  // =========================================================

  const [technicalHistory, setTechnicalHistory] =
    useState([]);

  const [technicalHistoryLoading, setTechnicalHistoryLoading] =
    useState(false);

  const [technicalHistoryError, setTechnicalHistoryError] =
    useState("");


  // =========================================================
  // USER
  // =========================================================

  const userName =
    user?.full_name ||
    user?.name ||
    "User";


  // =========================================================
  // GET INITIALS
  // =========================================================

  const getInitials = (name) => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };


  // =========================================================
  // LOAD APTITUDE HISTORY
  // =========================================================

  const loadAptitudeHistory = async () => {
    try {
      setHistoryLoading(true);
      setHistoryError("");

      const response =
        await getAptitudeHistory();

      console.log(
        "Aptitude history response:",
        response
      );

      const historyData =
        Array.isArray(response)
          ? response
          : response?.history || [];

      setAptitudeHistory(
        historyData
      );

    } catch (error) {
      console.error(
        "Failed to load aptitude history:",
        error
      );

      setHistoryError(
        "Unable to load assessment history."
      );

    } finally {
      setHistoryLoading(false);
    }
  };


  // =========================================================
  // LOAD TECHNICAL HISTORY
  // =========================================================

  const loadTechnicalHistory =
    async () => {
      try {
        setTechnicalHistoryLoading(
          true
        );

        setTechnicalHistoryError(
          ""
        );

        const response =
          await getTechnicalHistory();

        console.log(
          "Technical history response:",
          response
        );

        const historyData =
          Array.isArray(response)
            ? response
            : response?.history || [];

        setTechnicalHistory(
          historyData
        );

      } catch (error) {
        console.error(
          "Failed to load technical history:",
          error
        );

        setTechnicalHistoryError(
          "Unable to load technical assessment history."
        );

      } finally {
        setTechnicalHistoryLoading(
          false
        );
      }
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

  const getStatusClass = (
    status
  ) => {
    switch (
      String(status || "").toUpperCase()
    ) {
      case "COMPLETED":
        return "text-green-600";

      case "ABANDONED":
        return "text-red-600";

      case "IN_PROGRESS":
        return "text-blue-600";

      default:
        return "text-gray-900";
    }
  };


  // =========================================================
  // OPEN APTITUDE HISTORY
  // =========================================================

  const handleAptitudeHistory =
    () => {
      const nextState =
        !showAssessmentHistory;

      setShowAssessmentHistory(
        nextState
      );

      setShowTechnicalHistory(
        false
      );

      if (nextState) {
        loadAptitudeHistory();
      }
    };


  // =========================================================
  // OPEN TECHNICAL HISTORY
  // =========================================================

  const handleTechnicalHistory =
    () => {
      const nextState =
        !showTechnicalHistory;

      setShowTechnicalHistory(
        nextState
      );

      setShowAssessmentHistory(
        false
      );

      if (nextState) {
        loadTechnicalHistory();
      }
    };


  return (
    <div className="min-h-screen bg-[#f8fafc] text-gray-900">

      {/* =====================================================
          NAVBAR
      ===================================================== */}

      <header className="h-[68px] bg-white border-b border-gray-200">

        <div
          className="h-full flex items-center justify-between"
          style={{
            paddingLeft:
              "clamp(16px, 4vw, 40px)",
            paddingRight:
              "clamp(16px, 4vw, 40px)",
          }}
        >

          {/* Logo */}

          <div className="text-2xl font-bold tracking-tight">
            PREP.AI
          </div>


          {/* Navbar right */}

          <div className="flex items-center gap-6">

            <button
              className="text-[#52627a] hover:text-gray-900"
            >
              <Bell size={23} />
            </button>

            <button
              className="text-[#52627a] hover:text-gray-900"
            >
              <CircleHelp size={23} />
            </button>

            <div className="w-9 h-9 rounded-full bg-[#111827] text-white flex items-center justify-center text-sm font-semibold">
              {getInitials(userName)}
            </div>

          </div>

        </div>

      </header>


      {/* =====================================================
          BODY
      ===================================================== */}

      <div className="flex min-h-[calc(100vh-68px)]">


        {/* ===================================================
            SIDEBAR
        =================================================== */}

        <aside
          className="hidden lg:block w-[275px] shrink-0 bg-[#f1f3f6] border-r border-gray-300"
        >

          <div
            style={{
              paddingLeft: "40px",
              paddingRight: "40px",
              paddingTop: "32px",
            }}
          >

            {/* Candidate Portal */}

            <h2 className="text-[27px] leading-tight font-semibold">
              Candidate
              <br />
              Portal
            </h2>

            <p className="mt-1 text-[17px] text-gray-500">
              Professional Track
            </p>


            {/* =================================================
                START NEW TEST
            ================================================= */}

            <button
              onClick={() =>
                navigate(
                  "/aptitude/instructions"
                )
              }
              className="w-full bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition flex items-center justify-center"
              style={{
                marginTop: "30px",
                padding: "14px 18px",
              }}
            >
              +&nbsp;&nbsp;Start New Test
            </button>


            {/* =================================================
                NAVIGATION
            ================================================= */}

            <nav
              style={{
                marginTop: "45px",
              }}
            >

              {/* Dashboard */}

              <button
                onClick={() =>
                  navigate(
                    "/dashboard"
                  )
                }
                className="w-full flex items-center gap-5 rounded-lg bg-[#cfe0fb] text-[#52627a]"
                style={{
                  padding: "14px 18px",
                }}
              >

                <LayoutDashboard
                  size={23}
                />

                <span className="text-[16px] font-medium">
                  Dashboard
                </span>

              </button>


              {/* =================================================
                  HISTORY
              ================================================= */}

              <button
                onClick={() =>
                  setHistoryOpen(
                    !historyOpen
                  )
                }
                className="w-full flex items-center justify-between text-[#3f4650] rounded-lg"
                style={{
                  marginTop: "14px",
                  padding: "14px 18px",
                }}
              >

                <div className="flex items-center gap-5">

                  <History
                    size={23}
                  />

                  <span className="text-[16px] font-medium">
                    History
                  </span>

                </div>

                <ChevronDown
                  size={18}
                  className={`transition-transform duration-200 ${
                    historyOpen
                      ? "rotate-180"
                      : ""
                  }`}
                />

              </button>


             {/* =================================================
    HISTORY SUBMENU
================================================= */}

{historyOpen && (
  <div
    style={{
      marginLeft: "54px",
      marginTop: "10px",
      display: "flex",
      flexDirection: "column",
      gap: "18px",
    }}
  >

    {/* Aptitude History */}

    <button
      onClick={
        handleAptitudeHistory
      }
      className={`block text-[15px] text-left transition ${
        showAssessmentHistory
          ? "text-black font-semibold"
          : "text-gray-600 hover:text-black"
      }`}
    >
      Aptitude History
    </button>


    {/* Technical History */}

    <button
      onClick={
        handleTechnicalHistory
      }
      className={`block text-[15px] text-left transition ${
        showTechnicalHistory
          ? "text-black font-semibold"
          : "text-gray-600 hover:text-black"
      }`}
    >
      Technical History
    </button>


    {/* Coding History */}

    <button
      onClick={() =>
        navigate(
          "/coding/history"
        )
      }
      className="block text-[15px] text-left text-gray-600 hover:text-black transition"
    >
      Coding History
    </button>


    {/* Interview History */}

    <button
      className="block text-[15px] text-gray-600 text-left hover:text-black transition"
    >
      Interview History
    </button>

  </div>
)}


              {/* =================================================
                  SETTINGS
              ================================================= */}

              <button
                onClick={() =>
                  navigate(
                    "/settings"
                  )
                }
                className="w-full flex items-center gap-5 text-[#3f4650] rounded-lg"
                style={{
                  marginTop: "28px",
                  padding: "14px 18px",
                }}
              >

                <Settings
                  size={23}
                />

                <span className="text-[16px] font-medium">
                  Settings
                </span>

              </button>

            </nav>

          </div>

        </aside>


        {/* ===================================================
            MAIN CONTENT
        =================================================== */}

        <main className="flex-1 min-w-0">

          <div
            style={{
              paddingLeft:
                "clamp(20px, 4vw, 40px)",
              paddingRight:
                "clamp(20px, 4vw, 40px)",
              paddingTop: "40px",
              paddingBottom: "40px",
            }}
          >

            {/* =================================================
                WELCOME SECTION
            ================================================= */}

            <section>

              <h1 className="text-3xl sm:text-4xl lg:text-[50px] leading-tight font-bold tracking-tight text-gray-900">
                Welcome back, {userName}
              </h1>

              <p className="text-base sm:text-lg lg:text-[20px] text-[#52627a] max-w-[760px]">
                Ready for your next challenge? Your progress is tracking
                <span className="font-medium">
                  {" "}15% higher than last month.
                </span>
              </p>

            </section>


            {/* =================================================
                STATISTICS
            ================================================= */}

            <section
              className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
              style={{
                marginTop: "40px",
                gap: "24px",
              }}
            >

              {/* Tests Taken */}

              <div
                className="bg-white border border-gray-300 rounded-xl flex flex-col justify-center"
                style={{
                  padding:
                    "22px 26px",
                  minHeight:
                    "118px",
                }}
              >

                <p className="text-sm font-semibold tracking-wide text-[#52627a]">
                  TESTS TAKEN
                </p>

                <p className="mt-2 text-4xl font-bold text-gray-900">
                  12
                </p>

              </div>


              {/* Average Score */}

              <div
                className="bg-white border border-gray-300 rounded-xl flex flex-col justify-center"
                style={{
                  padding:
                    "22px 26px",
                  minHeight:
                    "118px",
                }}
              >

                <p className="text-sm font-semibold tracking-wide text-[#52627a]">
                  AVERAGE SCORE
                </p>

                <p className="mt-2 text-4xl font-bold text-gray-900">
                  84%
                </p>

              </div>


              {/* Best Score */}

              <div
                className="bg-white border border-gray-300 rounded-xl flex flex-col justify-center"
                style={{
                  padding:
                    "22px 26px",
                  minHeight:
                    "118px",
                }}
              >

                <p className="text-sm font-semibold tracking-wide text-[#52627a]">
                  BEST SCORE
                </p>

                <p className="mt-2 text-4xl font-bold text-gray-900">
                  96%
                </p>

              </div>


              {/* Interviews */}

              <div
                className="bg-white border border-gray-300 rounded-xl flex flex-col justify-center"
                style={{
                  padding:
                    "22px 26px",
                  minHeight:
                    "118px",
                }}
              >

                <p className="text-sm font-semibold tracking-wide text-[#52627a]">
                  INTERVIEWS
                </p>

                <p className="mt-2 text-4xl font-bold text-gray-900">
                  3
                </p>

              </div>

            </section>


            {/* =================================================
                ASSESSMENT CARDS
            ================================================= */}

            <section
              className="grid grid-cols-1 xl:grid-cols-2"
              style={{
                marginTop: "40px",
                gap: "24px",
              }}
            >

              {/* =================================================
                  APTITUDE ASSESSMENT
              ================================================= */}

              <div
                className="bg-white border border-gray-300 rounded-xl flex flex-col"
                style={{
                  padding:
                    "32px 34px",
                  minHeight:
                    "355px",
                }}
              >

                <div
                  className="flex items-center justify-center rounded-xl"
                  style={{
                    width: "60px",
                    height: "60px",
                    backgroundColor:
                      "#cfe0fb",
                  }}
                >
                  <span className="text-3xl">
                    🧠
                  </span>
                </div>


                <div
                  style={{
                    marginTop:
                      "22px",
                  }}
                >

                  <h2 className="text-2xl font-bold text-gray-900">
                    Aptitude Assessment
                  </h2>

                  <p
                    className="text-lg text-[#52627a]"
                    style={{
                      marginTop:
                        "14px",
                      lineHeight:
                        "1.6",
                      maxWidth:
                        "620px",
                    }}
                  >
                    Test your logical reasoning, numerical ability, and verbal
                    comprehension skills required for leadership roles.
                  </p>

                </div>


                <div
                  style={{
                    marginTop:
                      "30px",
                  }}
                >

                  <button
                    onClick={() =>
                      navigate(
                        "/aptitude/instructions"
                      )
                    }
                    className="bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition"
                    style={{
                      padding:
                        "14px 34px",
                    }}
                  >
                    Start Assessment
                  </button>

                </div>

              </div>


              {/* =================================================
                  TECHNICAL ASSESSMENT
              ================================================= */}

              <div
                className="bg-white border border-gray-300 rounded-xl flex flex-col"
                style={{
                  padding:
                    "32px 34px",
                  minHeight:
                    "355px",
                }}
              >

                <div
                  className="flex items-center justify-center rounded-xl"
                  style={{
                    width: "60px",
                    height: "60px",
                    backgroundColor:
                      "#cfe0fb",
                  }}
                >
                  <span className="text-3xl">
                    💻
                  </span>
                </div>


                <div
                  style={{
                    marginTop:
                      "22px",
                  }}
                >

                  <h2 className="text-2xl font-bold text-gray-900">
                    Technical Assessment
                  </h2>

                  <p
                    className="text-lg text-[#52627a]"
                    style={{
                      marginTop:
                        "14px",
                      lineHeight:
                        "1.6",
                      maxWidth:
                        "620px",
                    }}
                  >
                    Measure your domain knowledge in Software Architecture,
                    Databases, and Cloud infrastructure systems.
                  </p>

                </div>


                <div
                  style={{
                    marginTop:
                      "30px",
                  }}
                >

                  <button
                    onClick={() =>
                      navigate(
                        "/technical/instructions"
                      )
                    }
                    className="bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition"
                    style={{
                      padding:
                        "14px 34px",
                    }}
                  >
                    Start Assessment
                  </button>

                </div>

              </div>

            </section>


            {/* =================================================
                CODING + AI INTERVIEW
            ================================================= */}

            <section
              className="grid grid-cols-1 xl:grid-cols-2"
              style={{
                marginTop:
                  "24px",
                gap: "24px",
              }}
            >

              {/* Coding Assessment */}

              <div
                className="bg-white border border-gray-300 rounded-xl flex flex-col"
                style={{
                  padding:
                    "32px 34px",
                  minHeight:
                    "355px",
                }}
              >

                <div
                  className="flex items-center justify-center rounded-xl"
                  style={{
                    width: "60px",
                    height: "60px",
                    backgroundColor:
                      "#cfe0fb",
                  }}
                >
                  <span className="text-3xl">
                    ⌨️
                  </span>
                </div>


                <div
                  style={{
                    marginTop:
                      "22px",
                  }}
                >

                  <h2 className="text-2xl font-bold text-gray-900">
                    Coding Assessment
                  </h2>

                  <p
                    className="text-lg text-[#52627a]"
                    style={{
                      marginTop:
                        "14px",
                      lineHeight:
                        "1.6",
                      maxWidth:
                        "620px",
                    }}
                  >
                    Real-time coding challenges focusing on algorithms,
                    data structures, and optimized problem solving.
                  </p>

                </div>


                <div
                  style={{
                    marginTop:
                      "30px",
                  }}
                >

                 <button
  onClick={() =>
    navigate(
      "/coding/instructions"
    )
  }
  className="bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition"
  style={{
    padding: "14px 34px",
  }}
>
  Start Assessment
</button>

                </div>

              </div>


              {/* AI Mock Interview */}

              <div
                className="border rounded-xl flex flex-col"
                style={{
                  padding:
                    "32px 34px",
                  minHeight:
                    "355px",
                  backgroundColor:
                    "#111827",
                  borderColor:
                    "#111827",
                }}
              >

                <div
                  className="flex items-center justify-center rounded-xl"
                  style={{
                    width: "60px",
                    height: "60px",
                    backgroundColor:
                      "#273248",
                  }}
                >
                  <span className="text-3xl">
                    🎤
                  </span>
                </div>


                <div
                  style={{
                    marginTop:
                      "22px",
                  }}
                >

                  <h2 className="text-2xl font-bold text-white">
                    AI Mock Interview
                  </h2>

                  <p
                    className="text-lg"
                    style={{
                      marginTop:
                        "14px",
                      lineHeight:
                        "1.6",
                      maxWidth:
                        "620px",
                      color:
                        "#9aa4b8",
                    }}
                  >
                    Practice behavioral questions with our real-time AI
                    interviewer. Get instant feedback on your delivery.
                  </p>

                </div>


                <div
                  style={{
                    marginTop:
                      "30px",
                  }}
                >

                  <button
                    onClick={() =>
                      navigate(
                        "/interview"
                      )
                    }
                    className="bg-white text-gray-900 rounded-lg font-semibold hover:bg-gray-100 transition"
                    style={{
                      padding:
                        "14px 34px",
                    }}
                  >
                    Launch Interview
                  </button>

                </div>

              </div>

            </section>


            {/* =================================================
                RECENT ACTIVITY
            ================================================= */}

            <section
              style={{
                marginTop:
                  "40px",
              }}
            >

              <div
                className="bg-white border border-gray-300 rounded-xl"
                style={{
                  padding:
                    "28px 32px",
                }}
              >

                <div className="flex items-center justify-between">

                  <div>

                    <h2 className="text-2xl font-bold text-gray-900">
                      Recent Activity
                    </h2>

                    <p
                      className="text-[#52627a]"
                      style={{
                        marginTop:
                          "6px",
                      }}
                    >
                      Your latest assessments and interviews
                    </p>

                  </div>


                  <button
                    onClick={() => {
                      setShowAssessmentHistory(
                        true
                      );

                      setShowTechnicalHistory(
                        false
                      );

                      if (
                        aptitudeHistory.length ===
                        0
                      ) {
                        loadAptitudeHistory();
                      }
                    }}
                    className="text-sm font-semibold text-gray-700 hover:text-black transition"
                  >
                    View All
                  </button>

                </div>


                {/* Activity items */}

                <div
                  style={{
                    marginTop:
                      "28px",
                    display:
                      "flex",
                    flexDirection:
                      "column",
                    gap: "16px",
                  }}
                >

                  {/* Activity 1 */}

                  <div
                    className="border border-gray-200 rounded-lg flex items-center justify-between"
                    style={{
                      padding:
                        "18px 20px",
                    }}
                  >

                    <div className="flex items-center gap-4">

                      <div
                        className="flex items-center justify-center rounded-lg"
                        style={{
                          width:
                            "48px",
                          height:
                            "48px",
                          backgroundColor:
                            "#cfe0fb",
                        }}
                      >
                        🧠
                      </div>

                      <div>

                        <h3 className="font-semibold text-gray-900">
                          Aptitude Assessment
                        </h3>

                        <p className="text-sm text-gray-500">
                          Completed • Quantitative & Logical
                        </p>

                      </div>

                    </div>


                    <div className="text-right">

                      <p className="text-lg font-bold text-gray-900">
                        84%
                      </p>

                      <p className="text-sm text-gray-500">
                        Score
                      </p>

                    </div>

                  </div>


                  {/* Activity 2 */}

                  <div
                    className="border border-gray-200 rounded-lg flex items-center justify-between"
                    style={{
                      padding:
                        "18px 20px",
                    }}
                  >

                    <div className="flex items-center gap-4">

                      <div
                        className="flex items-center justify-center rounded-lg"
                        style={{
                          width:
                            "48px",
                          height:
                            "48px",
                          backgroundColor:
                            "#cfe0fb",
                        }}
                      >
                        💻
                      </div>

                      <div>

                        <h3 className="font-semibold text-gray-900">
                          Technical Assessment
                        </h3>

                        <p className="text-sm text-gray-500">
                          Completed • Python & SQL
                        </p>

                      </div>

                    </div>


                    <div className="text-right">

                      <p className="text-lg font-bold text-gray-900">
                        91%
                      </p>

                      <p className="text-sm text-gray-500">
                        Score
                      </p>

                    </div>

                  </div>


                  {/* Activity 3 */}

                  <div
                    className="border border-gray-200 rounded-lg flex items-center justify-between"
                    style={{
                      padding:
                        "18px 20px",
                    }}
                  >

                    <div className="flex items-center gap-4">

                      <div
                        className="flex items-center justify-center rounded-lg"
                        style={{
                          width:
                            "48px",
                          height:
                            "48px",
                          backgroundColor:
                            "#cfe0fb",
                        }}
                      >
                        🎤
                      </div>

                      <div>

                        <h3 className="font-semibold text-gray-900">
                          AI Mock Interview
                        </h3>

                        <p className="text-sm text-gray-500">
                          Completed • Technical Interview
                        </p>

                      </div>

                    </div>


                    <div className="text-right">

                      <p className="text-lg font-bold text-gray-900">
                        88%
                      </p>

                      <p className="text-sm text-gray-500">
                        Score
                      </p>

                    </div>

                  </div>

                </div>

              </div>

            </section>


            {/* =================================================
                APTITUDE HISTORY
            ================================================= */}

            {showAssessmentHistory && (
              <section
                style={{
                  marginTop:
                    "24px",
                }}
              >

                <div
                  className="bg-white border border-gray-300 rounded-xl"
                  style={{
                    padding:
                      "28px 32px",
                  }}
                >

                  <div className="flex items-center justify-between">

                    <div>

                      <h2 className="text-2xl font-bold text-gray-900">
                        Aptitude Assessment History
                      </h2>

                      <p
                        className="text-[#52627a]"
                        style={{
                          marginTop:
                            "6px",
                        }}
                      >
                        Your completed aptitude assessments
                      </p>

                    </div>


                    <button
                      onClick={() =>
                        navigate(
                          "/aptitude/history"
                        )
                      }
                      className="text-sm font-semibold text-gray-600 hover:text-black transition"
                    >
                      View Full History
                    </button>

                  </div>


                  {/* Loading */}

                  {historyLoading && (
                    <div
                      className="text-gray-500 text-center"
                      style={{
                        marginTop:
                          "28px",
                        padding:
                          "24px",
                      }}
                    >
                      Loading assessment history...
                    </div>
                  )}


                  {/* Error */}

                  {!historyLoading &&
                    historyError && (
                      <div
                        className="bg-red-50 border border-red-200 text-red-700 rounded-lg"
                        style={{
                          marginTop:
                            "24px",
                          padding:
                            "16px 18px",
                        }}
                      >
                        {historyError}
                      </div>
                    )}


                  {/* Empty */}

                  {!historyLoading &&
                    !historyError &&
                    aptitudeHistory.length ===
                      0 && (
                      <div
                        className="border border-gray-200 rounded-lg text-center text-gray-500"
                        style={{
                          marginTop:
                            "24px",
                          padding:
                            "30px",
                        }}
                      >
                        No aptitude assessments found.
                      </div>
                    )}


                  {/* History List */}

                  {!historyLoading &&
                    !historyError &&
                    aptitudeHistory.length >
                      0 && (

                      <div
                        style={{
                          marginTop:
                            "24px",
                          display:
                            "flex",
                          flexDirection:
                            "column",
                          gap:
                            "14px",
                        }}
                      >

                        {aptitudeHistory.map(
                          (
                            item,
                            index
                          ) => (

                            <div
                              key={
                                item.assessment_id ||
                                index
                              }
                              className="border border-gray-200 rounded-lg"
                              style={{
                                padding:
                                  "20px",
                              }}
                            >

                              <div className="flex items-center justify-between">

                                <div>

                                  <h3 className="font-semibold text-gray-900">
                                    Aptitude Assessment
                                  </h3>

                                  <p
                                    className="text-sm text-gray-500"
                                    style={{
                                      marginTop:
                                        "5px",
                                    }}
                                  >
                                    Assessment ID: #
                                    {
                                      item.assessment_id
                                    }
                                  </p>

                                </div>


                                <div className="text-right">

                                  <p className="text-xl font-bold text-gray-900">
                                    {Number(
                                      item.percentage ||
                                        0
                                    ).toFixed(
                                      2
                                    )}
                                    %
                                  </p>

                                  <p className="text-sm text-gray-500">
                                    Score
                                  </p>

                                </div>

                              </div>


                              <div
                                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4"
                                style={{
                                  marginTop:
                                    "18px",
                                  gap:
                                    "12px",
                                }}
                              >

                                <div
                                  className="bg-gray-50 rounded-lg"
                                  style={{
                                    padding:
                                      "14px",
                                  }}
                                >
                                  <p className="text-xs text-gray-500">
                                    Total Score
                                  </p>

                                  <p
                                    className="font-semibold text-gray-900"
                                    style={{
                                      marginTop:
                                        "4px",
                                    }}
                                  >
                                    {Number(
                                      item.total_score ||
                                        0
                                    ).toFixed(
                                      2
                                    )}
                                  </p>
                                </div>


                                <div
                                  className="bg-gray-50 rounded-lg"
                                  style={{
                                    padding:
                                      "14px",
                                  }}
                                >
                                  <p className="text-xs text-gray-500">
                                    Status
                                  </p>

                                  <p
                                    className={`font-semibold ${getStatusClass(
                                      item.status
                                    )}`}
                                    style={{
                                      marginTop:
                                        "4px",
                                    }}
                                  >
                                    {item.status ||
                                      "—"}
                                  </p>
                                </div>


                                <div
                                  className="bg-gray-50 rounded-lg"
                                  style={{
                                    padding:
                                      "14px",
                                  }}
                                >
                                  <p className="text-xs text-gray-500">
                                    Started
                                  </p>

                                  <p
                                    className="font-semibold text-gray-900"
                                    style={{
                                      marginTop:
                                        "4px",
                                    }}
                                  >
                                    {formatDate(
                                      item.started_at
                                    )}
                                  </p>
                                </div>


                                <div
                                  className="bg-gray-50 rounded-lg"
                                  style={{
                                    padding:
                                      "14px",
                                  }}
                                >
                                  <p className="text-xs text-gray-500">
                                    Completed
                                  </p>

                                  <p
                                    className="font-semibold text-gray-900"
                                    style={{
                                      marginTop:
                                        "4px",
                                    }}
                                  >
                                    {formatDate(
                                      item.ended_at
                                    )}
                                  </p>
                                </div>

                              </div>

                            </div>

                          )
                        )}

                      </div>

                    )}

                </div>

              </section>
            )}


            {/* =================================================
                TECHNICAL HISTORY
            ================================================= */}

            {showTechnicalHistory && (
              <section
                style={{
                  marginTop:
                    "24px",
                }}
              >

                <div
                  className="bg-white border border-gray-300 rounded-xl"
                  style={{
                    padding:
                      "28px 32px",
                  }}
                >

                  {/* Header */}

                  <div className="flex items-center justify-between">

                    <div>

                      <h2 className="text-2xl font-bold text-gray-900">
                        Technical Assessment History
                      </h2>

                      <p
                        className="text-[#52627a]"
                        style={{
                          marginTop:
                            "6px",
                        }}
                      >
                        Your previous technical assessment attempts
                      </p>

                    </div>


                    <button
                      onClick={() =>
                        navigate(
                          "/technical/history"
                        )
                      }
                      className="text-sm font-semibold text-gray-600 hover:text-black transition"
                    >
                      View Full History
                    </button>

                  </div>


                  {/* Loading */}

                  {technicalHistoryLoading && (
                    <div
                      className="text-gray-500 text-center"
                      style={{
                        marginTop:
                          "28px",
                        padding:
                          "24px",
                      }}
                    >
                      Loading technical assessment history...
                    </div>
                  )}


                  {/* Error */}

                  {!technicalHistoryLoading &&
                    technicalHistoryError && (
                      <div
                        className="bg-red-50 border border-red-200 text-red-700 rounded-lg"
                        style={{
                          marginTop:
                            "24px",
                          padding:
                            "16px 18px",
                        }}
                      >
                        {technicalHistoryError}
                      </div>
                    )}


                  {/* Empty */}

                  {!technicalHistoryLoading &&
                    !technicalHistoryError &&
                    technicalHistory.length ===
                      0 && (
                      <div
                        className="border border-gray-200 rounded-lg text-center text-gray-500"
                        style={{
                          marginTop:
                            "24px",
                          padding:
                            "30px",
                        }}
                      >
                        No technical assessments found.
                      </div>
                    )}


                  {/* Technical History List */}

                  {!technicalHistoryLoading &&
                    !technicalHistoryError &&
                    technicalHistory.length >
                      0 && (

                      <div
                        style={{
                          marginTop:
                            "24px",
                          display:
                            "flex",
                          flexDirection:
                            "column",
                          gap:
                            "14px",
                        }}
                      >

                        {technicalHistory.map(
                          (
                            item,
                            index
                          ) => (

                            <div
                              key={
                                item.assessment_id ||
                                index
                              }
                              className="border border-gray-200 rounded-lg"
                              style={{
                                padding:
                                  "20px",
                              }}
                            >

                              {/* ================= HEADER ================= */}

                              <div className="flex items-center justify-between">

                                <div>

                                  <div className="flex items-center gap-3">

                                    <h3 className="font-semibold text-gray-900">
                                      {getTechnologyName(
                                        item.technology
                                      )}
                                    </h3>

                                    <span
                                      className={`text-xs font-semibold ${getStatusClass(
                                        item.status
                                      )}`}
                                    >
                                      {item.status ||
                                        "—"}
                                    </span>

                                  </div>

                                  <p
                                    className="text-sm text-gray-500"
                                    style={{
                                      marginTop:
                                        "5px",
                                    }}
                                  >
                                    Assessment ID: #
                                    {
                                      item.assessment_id
                                    }
                                  </p>

                                </div>


                                {/* Percentage */}

                                <div className="text-right">

                                  <p className="text-xl font-bold text-gray-900">
                                    {item.percentage !==
                                      null &&
                                    item.percentage !==
                                      undefined
                                      ? `${Number(
                                          item.percentage
                                        ).toFixed(
                                          2
                                        )}%`
                                      : "—"}
                                  </p>

                                  <p className="text-sm text-gray-500">
                                    Percentage
                                  </p>

                                </div>

                              </div>


                              {/* ================= DETAILS ================= */}

                              <div
                                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4"
                                style={{
                                  marginTop:
                                    "18px",
                                  gap:
                                    "12px",
                                }}
                              >

                                {/* Score */}

                                <div
                                  className="bg-gray-50 rounded-lg"
                                  style={{
                                    padding:
                                      "14px",
                                  }}
                                >

                                  <p className="text-xs text-gray-500">
                                    Total Score
                                  </p>

                                  <p
                                    className="font-semibold text-gray-900"
                                    style={{
                                      marginTop:
                                        "4px",
                                    }}
                                  >
                                    {item.total_score ??
                                      "—"}
                                  </p>

                                </div>


                                {/* Status */}

                                <div
                                  className="bg-gray-50 rounded-lg"
                                  style={{
                                    padding:
                                      "14px",
                                  }}
                                >

                                  <p className="text-xs text-gray-500">
                                    Status
                                  </p>

                                  <p
                                    className={`font-semibold ${getStatusClass(
                                      item.status
                                    )}`}
                                    style={{
                                      marginTop:
                                        "4px",
                                    }}
                                  >
                                    {item.status ||
                                      "—"}
                                  </p>

                                </div>


                                {/* Started */}

                                <div
                                  className="bg-gray-50 rounded-lg"
                                  style={{
                                    padding:
                                      "14px",
                                  }}
                                >

                                  <p className="text-xs text-gray-500">
                                    Started
                                  </p>

                                  <p
                                    className="font-semibold text-gray-900"
                                    style={{
                                      marginTop:
                                        "4px",
                                    }}
                                  >
                                    {formatDate(
                                      item.started_at
                                    )}
                                  </p>

                                </div>


                                {/* Completed */}

                                <div
                                  className="bg-gray-50 rounded-lg"
                                  style={{
                                    padding:
                                      "14px",
                                  }}
                                >

                                  <p className="text-xs text-gray-500">
                                    Completed
                                  </p>

                                  <p
                                    className="font-semibold text-gray-900"
                                    style={{
                                      marginTop:
                                        "4px",
                                    }}
                                  >
                                    {formatDate(
                                      item.ended_at
                                    )}
                                  </p>

                                </div>

                              </div>


                              {/* ================= REVIEW BUTTON ================= */}

                              <div
                                className="flex justify-end"
                                style={{
                                  marginTop:
                                    "18px",
                                }}
                              >

                                <button
                                  onClick={() =>
                                    navigate(
                                      `/technical/history/${item.assessment_id}`
                                    )
                                  }
                                  className="bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition"
                                  style={{
                                    padding:
                                      "11px 20px",
                                    fontSize:
                                      "13px",
                                  }}
                                >
                                  View Review
                                </button>

                              </div>

                            </div>

                          )
                        )}

                      </div>

                    )}

                </div>

              </section>
            )}

          </div>

        </main>

      </div>

    </div>
  );
}


export default Dashboard;