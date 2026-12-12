import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Code2,
  Play,
  Save,
  Send,
  AlertCircle,
  XCircle,
} from "lucide-react";

import {
  getCodingAssessment,
  saveCodingCode,
  runCodingCode,
  submitCodingSolution,
  submitCodingAssessment,
  abandonCodingAssessment,
} from "../../api/codingApi";


// =========================================================
// CODING TEST
// =========================================================

function CodingTest() {
  const navigate = useNavigate();

  const { assessment_id } =
    useParams();


  // =========================================================
  // ASSESSMENT STATE
  // =========================================================

  const [assessment, setAssessment] =
    useState(null);

  const [questions, setQuestions] =
    useState([]);

  const [currentIndex, setCurrentIndex] =
    useState(0);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");


  // =========================================================
  // CODE STATE
  // =========================================================

  const [codes, setCodes] =
    useState({});

  const [saving, setSaving] =
    useState(false);

  const [running, setRunning] =
    useState(false);

  const [
    submittingSolution,
    setSubmittingSolution,
  ] = useState(false);

  const [runResult, setRunResult] =
    useState(null);

  const [
    solutionResult,
    setSolutionResult,
  ] = useState(null);


  // =========================================================
  // ASSESSMENT SUBMISSION
  // =========================================================

  const [
    submittingAssessment,
    setSubmittingAssessment,
  ] = useState(false);


  // =========================================================
  // ASSESSMENT ABANDONMENT
  // =========================================================

  const [
    abandoningAssessment,
    setAbandoningAssessment,
  ] = useState(false);


  // =========================================================
  // TIMER
  // =========================================================

  /*
   * null is important here.
   *
   * We don't want the auto-submit effect
   * to think that the assessment has reached
   * 00:00 before the real timer is calculated.
   */

  const [timeRemaining, setTimeRemaining] =
    useState(null);


  /*
   * Prevent automatic submission from
   * happening more than once.
   */

  const autoSubmittedRef =
    useRef(false);


  // =========================================================
  // CURRENT QUESTION
  // =========================================================

  const currentQuestion =
    questions[currentIndex];


  // =========================================================
  // GET QUESTION ID
  // =========================================================

  const getQuestionId = (
    question
  ) => {
    return (
      question?.question_id ??
      question?.id
    );
  };


  // =========================================================
  // LOAD ASSESSMENT
  // =========================================================

  useEffect(() => {
    const loadAssessment =
      async () => {

        try {
          setLoading(true);
          setError("");

          console.log(
            "Loading coding assessment:",
            assessment_id
          );


          const data =
            await getCodingAssessment(
              assessment_id
            );


          console.log(
            "Coding assessment response:",
            data
          );


          setAssessment(data);


          const loadedQuestions =
            data?.questions || [];


          setQuestions(
            loadedQuestions
          );


          // =================================================
          // TIMER INITIALIZATION
          // =================================================

          /*
           * Do NOT do:
           *
           * setTimeRemaining(data.duration)
           *
           * because that would reset the timer
           * whenever the page is refreshed.
           *
           * The actual timer is calculated from:
           *
           * started_at + duration
           */

          setTimeRemaining(null);

          autoSubmittedRef.current =
            false;


          // =================================================
          // RESTORE EXISTING SOURCE CODE
          // =================================================

          const restoredCodes =
            {};


          loadedQuestions.forEach(
            (question) => {

              const questionId =
                getQuestionId(
                  question
                );


              if (!questionId) {
                return;
              }


              restoredCodes[
                questionId
              ] =
                question.source_code ??
                question.starter_code ??
                "";
            }
          );


          setCodes(
            restoredCodes
          );

        } catch (err) {

          console.error(
            "Failed to load coding assessment:",
            err
          );


          setError(
            err?.response?.data?.detail ||
            "Unable to load coding assessment."
          );

        } finally {

          setLoading(false);
        }
      };


    if (assessment_id) {
      loadAssessment();
    }

  }, [
    assessment_id,
  ]);


  // =========================================================
  // TIMER
  // =========================================================

  useEffect(() => {

    /*
     * Wait until the backend assessment
     * has supplied both values.
     */

    if (
      !assessment?.started_at ||
      !assessment?.duration
    ) {
      return;
    }


    const calculateTimeRemaining =
      () => {

        /*
         * Backend started_at is UTC.
         *
         * JavaScript converts the ISO timestamp
         * correctly using Date().
         */

        const startTime =
          new Date(
            assessment.started_at
          ).getTime();


        const durationMilliseconds =
          Number(
            assessment.duration
          ) * 1000;


        const endTime =
          startTime +
          durationMilliseconds;


        const currentTime =
          Date.now();


        const remainingMilliseconds =
          endTime -
          currentTime;


        const remainingSeconds =
          Math.max(
            0,
            Math.floor(
              remainingMilliseconds /
                1000
            )
          );


        setTimeRemaining(
          remainingSeconds
        );
      };


    /*
     * Calculate immediately.
     *
     * This prevents the timer from
     * displaying an incorrect value
     * for the first second.
     */

    calculateTimeRemaining();


    /*
     * Recalculate every second.
     */

    const timer =
      setInterval(
        calculateTimeRemaining,
        1000
      );


    return () => {
      clearInterval(timer);
    };

  }, [
    assessment?.started_at,
    assessment?.duration,
  ]);


  // =========================================================
  // AUTO SUBMIT WHEN TIME EXPIRES
  // =========================================================

  useEffect(() => {

    /*
     * Don't do anything until the actual
     * timer has been calculated.
     */

    if (
      timeRemaining === null
    ) {
      return;
    }


    if (
      timeRemaining !== 0
    ) {
      return;
    }


    if (
      !assessment?.assessment_id
    ) {
      return;
    }


    /*
     * Prevent duplicate automatic
     * submissions.
     */

    if (
      autoSubmittedRef.current
    ) {
      return;
    }


    /*
     * If the user has already clicked
     * Submit Assessment, don't submit again.
     */

    if (
      submittingAssessment
    ) {
      return;
    }


    /*
     * If the user is abandoning the
     * assessment, don't auto-submit.
     */

    if (
      abandoningAssessment
    ) {
      return;
    }


    autoSubmittedRef.current =
      true;


    const submitAutomatically =
      async () => {

        try {

          setSubmittingAssessment(
            true
          );

          setError("");


          console.log(
            "Time expired. Automatically submitting assessment."
          );


          // -----------------------------------------------
          // SAVE CURRENT CODE FIRST
          // -----------------------------------------------

          await handleSaveCode();


          // -----------------------------------------------
          // SUBMIT COMPLETE ASSESSMENT
          // -----------------------------------------------

          await submitCodingAssessment(
            Number(
              assessment.assessment_id
            )
          );


          // -----------------------------------------------
          // GO TO RESULT
          // -----------------------------------------------

          navigate(
            `/coding/result/${assessment.assessment_id}`
          );

        } catch (err) {

          console.error(
            "Automatic assessment submission failed:",
            err
          );


          autoSubmittedRef.current =
            false;


          setError(
            err?.response?.data?.detail ||
            "Unable to automatically submit assessment."
          );

        } finally {

          setSubmittingAssessment(
            false
          );
        }
      };


    submitAutomatically();

  }, [
    timeRemaining,
    assessment,
    submittingAssessment,
    abandoningAssessment,
    navigate,
  ]);


  // =========================================================
  // FORMAT TIMER
  // =========================================================

  const formatTime = (
    seconds
  ) => {

    if (
      seconds === null ||
      seconds === undefined
    ) {
      return "--:--";
    }


    const hours =
      Math.floor(
        seconds / 3600
      );


    const minutes =
      Math.floor(
        (seconds % 3600) /
          60
      );


    const remainingSeconds =
      seconds % 60;


    if (
      hours > 0
    ) {

      return `${String(
        hours
      ).padStart(
        2,
        "0"
      )}:${String(
        minutes
      ).padStart(
        2,
        "0"
      )}:${String(
        remainingSeconds
      ).padStart(
        2,
        "0"
      )}`;
    }


    return `${String(
      minutes
    ).padStart(
      2,
      "0"
    )}:${String(
      remainingSeconds
    ).padStart(
      2,
      "0"
    )}`;
  };


  // =========================================================
  // HANDLE CODE CHANGE
  // =========================================================

  const handleCodeChange = (
    value
  ) => {

    if (
      !currentQuestion
    ) {
      return;
    }


    const questionId =
      getQuestionId(
        currentQuestion
      );


    setCodes(
      (previous) => ({
        ...previous,
        [questionId]:
          value,
      })
    );


    setRunResult(null);
    setSolutionResult(null);
  };


  // =========================================================
  // GET CURRENT CODE
  // =========================================================

  const getCurrentCode = () => {

    if (
      !currentQuestion
    ) {
      return "";
    }


    const questionId =
      getQuestionId(
        currentQuestion
      );


    return (
      codes[questionId] ??
      currentQuestion.starter_code ??
      ""
    );
  };


  // =========================================================
  // SAVE CODE
  // =========================================================

  const handleSaveCode =
    async () => {

      if (
        !currentQuestion
      ) {
        return;
      }


      const questionId =
        getQuestionId(
          currentQuestion
        );


      const sourceCode =
        getCurrentCode();


      try {

        setSaving(true);
        setError("");
        setSolutionResult(null);


        const response =
          await saveCodingCode({
            assessment_id:
              Number(
                assessment_id
              ),

            coding_question_id:
              questionId,

            language:
              assessment?.language ||
              currentQuestion.language,

            source_code:
              sourceCode,
          });


        console.log(
          "Save code response:",
          response
        );


        setRunResult({
          type: "success",

          message:
            response?.message ||
            "Code saved successfully.",
        });

      } catch (err) {

        console.error(
          "Save code failed:",
          err
        );


        setRunResult({
          type: "error",

          message:
            err?.response?.data?.detail ||
            "Unable to save code.",
        });

      } finally {

        setSaving(false);
      }
    };


  // =========================================================
  // RUN CODE
  // =========================================================

  const handleRunCode =
    async () => {

      if (
        !currentQuestion
      ) {
        return;
      }


      const questionId =
        getQuestionId(
          currentQuestion
        );


      const sourceCode =
        getCurrentCode();


      try {

        setRunning(true);
        setRunResult(null);
        setError("");


        // ---------------------------------------------------
        // RUN CODE ENDPOINT
        // ---------------------------------------------------

        const response =
          await runCodingCode({
            coding_question_id:
              questionId,

            language:
              assessment?.language ||
              currentQuestion.language,

            source_code:
              sourceCode,
          });


        console.log(
          "Run code response:",
          response
        );


        setRunResult({
          type: "result",
          data: response,
        });

      } catch (err) {

        console.error(
          "Run code failed:",
          err
        );


        setRunResult({
          type: "error",

          message:
            err?.response?.data?.detail ||
            "Unable to run the code.",
        });

      } finally {

        setRunning(false);
      }
    };


  // =========================================================
  // SUBMIT CURRENT SOLUTION
  // =========================================================

  const handleSubmitSolution =
    async () => {

      if (
        !currentQuestion
      ) {
        return;
      }


      const questionId =
        getQuestionId(
          currentQuestion
        );


      const sourceCode =
        getCurrentCode();


      try {

        setSubmittingSolution(
          true
        );

        setSolutionResult(
          null
        );

        setError("");


        // ---------------------------------------------------
        // SAVE FIRST
        // ---------------------------------------------------

        await saveCodingCode({
          assessment_id:
            Number(
              assessment_id
            ),

          coding_question_id:
            questionId,

          language:
            assessment?.language ||
            currentQuestion.language,

          source_code:
            sourceCode,
        });


        // ---------------------------------------------------
        // SUBMIT SOLUTION
        // ---------------------------------------------------

        const response =
          await submitCodingSolution({
            assessment_id:
              Number(
                assessment_id
              ),

            coding_question_id:
              questionId,

            language:
              assessment?.language ||
              currentQuestion.language,

            source_code:
              sourceCode,
          });


        console.log(
          "Submit solution response:",
          response
        );


        setSolutionResult(
          response
        );

      } catch (err) {

        console.error(
          "Submit solution failed:",
          err
        );


        setError(
          err?.response?.data?.detail ||
          "Unable to submit solution."
        );

      } finally {

        setSubmittingSolution(
          false
        );
      }
    };


  // =========================================================
  // NEXT QUESTION
  // =========================================================

  const handleNext =
    async () => {

      await handleSaveCode();


      if (
        currentIndex <
        questions.length - 1
      ) {

        setCurrentIndex(
          currentIndex + 1
        );


        setRunResult(null);
        setSolutionResult(null);


        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }
    };


  // =========================================================
  // PREVIOUS QUESTION
  // =========================================================

  const handlePrevious =
    async () => {

      await handleSaveCode();


      if (
        currentIndex > 0
      ) {

        setCurrentIndex(
          currentIndex - 1
        );


        setRunResult(null);
        setSolutionResult(null);


        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }
    };


  // =========================================================
  // QUESTION NAVIGATION
  // =========================================================

  const handleQuestionClick =
    async (
      index
    ) => {

      if (
        index === currentIndex
      ) {
        return;
      }


      await handleSaveCode();


      setCurrentIndex(
        index
      );


      setRunResult(null);
      setSolutionResult(null);


      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    };


  // =========================================================
  // SUBMIT COMPLETE ASSESSMENT
  // =========================================================

  const handleSubmitAssessment =
    async () => {

      if (
        submittingAssessment ||
        abandoningAssessment
      ) {
        return;
      }


      try {

        setSubmittingAssessment(
          true
        );

        setError("");


        // ---------------------------------------------------
        // SAVE CURRENT CODE
        // ---------------------------------------------------

        await handleSaveCode();


        // ---------------------------------------------------
        // SUBMIT COMPLETE ASSESSMENT
        // ---------------------------------------------------

        const response =
          await submitCodingAssessment(
            Number(
              assessment_id
            )
          );


        console.log(
          "Assessment submitted:",
          response
        );


        navigate(
          `/coding/result/${assessment_id}`
        );

      } catch (err) {

        console.error(
          "Assessment submission failed:",
          err
        );


        setError(
          err?.response?.data?.detail ||
          "Unable to submit assessment."
        );

      } finally {

        setSubmittingAssessment(
          false
        );
      }
    };


  // =========================================================
  // ABANDON ASSESSMENT
  // =========================================================

  const handleAbandonAssessment =
    async () => {

      if (
        abandoningAssessment ||
        submittingAssessment
      ) {
        return;
      }


      const confirmed =
        window.confirm(
          "Are you sure you want to abandon this assessment? Your attempt will be marked as abandoned."
        );


      if (!confirmed) {
        return;
      }


      try {

        setAbandoningAssessment(
          true
        );

        setError("");


        console.log(
          "Abandoning coding assessment:",
          assessment_id
        );


        // ---------------------------------------------------
        // ABANDON ASSESSMENT
        // ---------------------------------------------------

        const response =
          await abandonCodingAssessment(
            Number(
              assessment_id
            )
          );


        console.log(
          "Assessment abandoned:",
          response
        );


        // ---------------------------------------------------
        // GO TO HISTORY
        // ---------------------------------------------------

        navigate(
          "/coding/history"
        );

      } catch (err) {

        console.error(
          "Assessment abandonment failed:",
          err
        );


        setError(
          err?.response?.data?.detail ||
          "Unable to abandon assessment."
        );

      } finally {

        setAbandoningAssessment(
          false
        );
      }
    };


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

            paddingTop:
              "40px",

            paddingBottom:
              "40px",
          }}
        >

          <div
            className="bg-white border border-gray-300 rounded-xl text-center"
            style={{
              padding: "40px",
            }}
          >

            <p className="text-gray-600">
              Loading coding assessment...
            </p>

          </div>

        </main>

      </div>
    );
  }


  // =========================================================
  // ERROR
  // =========================================================

  if (
    error &&
    questions.length === 0
  ) {

    return (
      <div className="min-h-screen bg-[#f8fafc]">

        <main
          style={{
            paddingLeft:
              "clamp(20px, 4vw, 40px)",

            paddingRight:
              "clamp(20px, 4vw, 40px)",

            paddingTop:
              "40px",

            paddingBottom:
              "40px",
          }}
        >

          <div
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              padding: "40px",
            }}
          >

            <div className="flex items-center gap-3">

              <AlertCircle
                size={22}
                className="text-red-600"
              />

              <h2 className="text-xl font-bold text-gray-900">
                Unable to Load Assessment
              </h2>

            </div>


            <p
              className="text-red-600"
              style={{
                marginTop: "14px",
              }}
            >
              {error}
            </p>

          </div>

        </main>

      </div>
    );
  }


  // =========================================================
  // NO QUESTIONS
  // =========================================================

  if (
    !currentQuestion
  ) {

    return (
      <div className="min-h-screen bg-[#f8fafc]">

        <main
          style={{
            paddingLeft:
              "clamp(20px, 4vw, 40px)",

            paddingRight:
              "clamp(20px, 4vw, 40px)",

            paddingTop:
              "40px",

            paddingBottom:
              "40px",
          }}
        >

          <div
            className="bg-white border border-gray-300 rounded-xl text-center"
            style={{
              padding: "40px",
            }}
          >

            <p className="text-gray-600">
              No coding questions found.
            </p>

          </div>

        </main>

      </div>
    );
  }


  // =========================================================
  // CURRENT CODE
  // =========================================================

  const currentCode =
    getCurrentCode();


  // =========================================================
  // ACTION DISABLED STATE
  // =========================================================

  const actionsDisabled =
    saving ||
    running ||
    submittingSolution ||
    submittingAssessment ||
    abandoningAssessment;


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
            paddingLeft:
              "clamp(20px, 4vw, 40px)",

            paddingRight:
              "clamp(20px, 4vw, 40px)",

            paddingTop:
              "18px",

            paddingBottom:
              "18px",
          }}
        >

          <div>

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
                  Coding Assessment
                </h1>

                <p
                  className="text-[#52627a]"
                  style={{
                    marginTop: "4px",
                  }}
                >
                  Assessment #
                  {assessment.assessment_id}
                </p>

              </div>

            </div>

          </div>


          {/* =================================================
              TIMER
          ================================================= */}

          <div className="text-right">

            <p className="text-sm text-[#52627a]">
              Time Remaining
            </p>

            <div
              className={`flex items-center justify-end font-bold ${
                timeRemaining !== null &&
                timeRemaining <= 300
                  ? "text-red-600"
                  : "text-gray-900"
              }`}
              style={{
                gap: "7px",
                marginTop: "4px",
                fontSize: "24px",
              }}
            >

              <Clock3 size={21} />

              {formatTime(
                timeRemaining
              )}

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

          paddingTop:
            "40px",

          paddingBottom:
            "40px",
        }}
      >


        {/* ===================================================
            ASSESSMENT INFO
        =================================================== */}

        <section
          className="bg-white border border-gray-300 rounded-xl"
          style={{
            padding:
              "32px 34px",
          }}
        >

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

            <div>

              <p className="text-sm text-[#52627a]">
                Programming Language
              </p>

              <p
                className="text-2xl font-bold text-gray-900"
                style={{
                  marginTop: "6px",
                }}
              >
                {assessment.language}
              </p>

            </div>


            <div className="md:text-right">

              <p className="text-sm text-[#52627a]">
                Questions
              </p>

              <p
                className="text-2xl font-bold text-gray-900"
                style={{
                  marginTop: "6px",
                }}
              >
                {questions.length}
              </p>

            </div>

          </div>

        </section>


        {/* ===================================================
            WORKSPACE
        =================================================== */}

        <section
          className="grid grid-cols-1 xl:grid-cols-[250px_minmax(0,1fr)]"
          style={{
            marginTop: "24px",
            gap: "24px",
          }}
        >


          {/* =================================================
              QUESTION NAVIGATION
          ================================================= */}

          <aside
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              padding: "24px",
              height:
                "fit-content",
            }}
          >

            <h2 className="text-lg font-bold text-gray-900">
              Questions
            </h2>

            <p
              className="text-sm text-[#52627a]"
              style={{
                marginTop: "6px",
              }}
            >
              Question{" "}
              {currentIndex + 1}{" "}
              of{" "}
              {questions.length}
            </p>


            <div
              className="grid grid-cols-3"
              style={{
                marginTop: "22px",
                gap: "10px",
              }}
            >

              {questions.map(
                (
                  questionItem,
                  index
                ) => {

                  const questionId =
                    getQuestionId(
                      questionItem
                    );


                  const code =
                    codes[
                      questionId
                    ];


                  const answered =
                    code &&
                    code.trim() !==
                      "" &&
                    code !==
                      questionItem.starter_code;


                  const active =
                    index ===
                    currentIndex;


                  return (
                    <button
                      key={
                        questionId ||
                        index
                      }
                      onClick={() =>
                        handleQuestionClick(
                          index
                        )
                      }
                      disabled={
                        actionsDisabled
                      }
                      className={`rounded-lg font-semibold transition ${
                        active
                          ? "bg-black text-white"
                          : answered
                          ? "bg-[#cfe0fb] text-gray-900"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      } disabled:opacity-50`}
                      style={{
                        width: "44px",
                        height: "44px",
                      }}
                    >
                      {index + 1}
                    </button>
                  );
                }
              )}

            </div>


            <div
              style={{
                marginTop:
                  "24px",
              }}
            >

              <div className="flex items-center gap-2 text-xs text-gray-500">

                <span
                  className="rounded"
                  style={{
                    width: "10px",
                    height: "10px",
                    backgroundColor:
                      "#e5e7eb",
                  }}
                />

                Not Answered

              </div>


              <div
                className="flex items-center gap-2 text-xs text-gray-500"
                style={{
                  marginTop: "10px",
                }}
              >

                <span
                  className="rounded"
                  style={{
                    width: "10px",
                    height: "10px",
                    backgroundColor:
                      "#cfe0fb",
                  }}
                />

                Answered

              </div>

            </div>

          </aside>


          {/* =================================================
              QUESTION + EDITOR
          ================================================= */}

          <div className="min-w-0">

            <div
              className="bg-white border border-gray-300 rounded-xl"
              style={{
                padding:
                  "32px 34px",
              }}
            >


              {/* =============================================
                  QUESTION HEADER
              ============================================= */}

              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">

                <div>

                  <p className="text-sm text-[#52627a]">
                    Question{" "}
                    {currentIndex + 1}{" "}
                    of{" "}
                    {questions.length}
                  </p>

                  <h2
                    className="text-2xl sm:text-3xl font-bold text-gray-900"
                    style={{
                      marginTop: "8px",
                    }}
                  >
                    {currentQuestion.title}
                  </h2>

                </div>


                <div
                  className="flex items-center"
                  style={{
                    gap: "12px",
                  }}
                >

                  <span className="bg-gray-100 rounded-full px-4 py-2 text-sm font-semibold text-gray-700">
                    {
                      currentQuestion.difficulty
                    }
                  </span>

                  <span className="text-sm font-semibold text-gray-700">
                    {
                      currentQuestion.marks
                    }{" "}
                    Marks
                  </span>

                </div>

              </div>


              {/* =============================================
                  DESCRIPTION
              ============================================= */}

              <div
                style={{
                  marginTop:
                    "28px",
                }}
              >

                <h3 className="text-lg font-bold text-gray-900">
                  Problem Description
                </h3>

                <p
                  className="text-base text-[#52627a]"
                  style={{
                    marginTop:
                      "14px",

                    lineHeight:
                      "1.7",

                    whiteSpace:
                      "pre-wrap",
                  }}
                >
                  {
                    currentQuestion.description
                  }
                </p>

              </div>


              {/* =============================================
                  CODE EDITOR
              ============================================= */}

              <div
                style={{
                  marginTop:
                    "28px",
                }}
              >

                <div className="flex items-center justify-between">

                  <h3 className="text-lg font-bold text-gray-900">
                    Code Editor
                  </h3>

                  <span className="text-sm text-[#52627a]">
                    {
                      currentQuestion.language ||
                      assessment.language
                    }
                  </span>

                </div>


                <div
                  className="bg-[#111827] rounded-xl overflow-hidden"
                  style={{
                    marginTop:
                      "14px",
                  }}
                >

                  <textarea
                    value={
                      currentCode
                    }
                    onChange={(
                      event
                    ) =>
                      handleCodeChange(
                        event.target
                          .value
                      )
                    }
                    spellCheck="false"
                    disabled={
                      abandoningAssessment ||
                      submittingAssessment
                    }
                    className="w-full bg-[#111827] text-gray-100 outline-none resize-y font-mono disabled:opacity-70"
                    style={{
                      minHeight:
                        "420px",

                      padding:
                        "24px",

                      fontSize:
                        "14px",

                      lineHeight:
                        "1.7",
                    }}
                  />

                </div>

              </div>


              {/* =============================================
                  RUN RESULT
              ============================================= */}

              {runResult && (

                <div
                  className={`rounded-lg ${
                    runResult.type ===
                    "error"
                      ? "bg-red-50 border border-red-200 text-red-700"
                      : "bg-gray-50 border border-gray-200 text-gray-800"
                  }`}
                  style={{
                    marginTop:
                      "18px",

                    padding:
                      "18px",
                  }}
                >

                  {runResult.type ===
                  "error" ? (

                    <div className="flex items-start gap-2">

                      <AlertCircle
                        size={19}
                      />

                      <p>
                        {
                          runResult.message
                        }
                      </p>

                    </div>

                  ) : runResult.data ? (

                    <div>

                      <h4 className="font-bold text-gray-900">
                        Test Results
                      </h4>


                      <pre
                        className="overflow-x-auto text-sm"
                        style={{
                          marginTop:
                            "12px",

                          whiteSpace:
                            "pre-wrap",
                        }}
                      >
                        {JSON.stringify(
                          runResult.data,
                          null,
                          2
                        )}
                      </pre>

                    </div>

                  ) : (

                    <div className="flex items-center gap-2">

                      <CheckCircle2
                        size={19}
                        className="text-green-600"
                      />

                      <p>
                        Code executed successfully.
                      </p>

                    </div>

                  )}

                </div>
              )}


              {/* =============================================
                  SOLUTION RESULT
              ============================================= */}

              {solutionResult && (

                <div
                  className="bg-green-50 border border-green-200 rounded-lg text-green-800"
                  style={{
                    marginTop:
                      "18px",

                    padding:
                      "18px",
                  }}
                >

                  <div className="flex items-start gap-2">

                    <CheckCircle2
                      size={19}
                    />

                    <div>

                      <p className="font-semibold">
                        Solution submitted
                      </p>

                      <pre
                        className="text-sm overflow-x-auto"
                        style={{
                          marginTop:
                            "8px",

                          whiteSpace:
                            "pre-wrap",
                        }}
                      >
                        {JSON.stringify(
                          solutionResult,
                          null,
                          2
                        )}
                      </pre>

                    </div>

                  </div>

                </div>
              )}


              {/* =============================================
                  ACTION BUTTONS
              ============================================= */}

              <div
                className="flex flex-col lg:flex-row lg:items-center lg:justify-between"
                style={{
                  marginTop:
                    "24px",

                  gap:
                    "14px",
                }}
              >

                {/* LEFT ACTIONS */}

                <div
                  className="flex flex-wrap items-center"
                  style={{
                    gap:
                      "12px",
                  }}
                >

                  {/* SAVE CODE */}

                  <button
                    onClick={
                      handleSaveCode
                    }
                    disabled={
                      actionsDisabled
                    }
                    className="border border-gray-400 bg-white text-gray-800 rounded-lg font-semibold hover:bg-gray-50 transition flex items-center disabled:opacity-50"
                    style={{
                      gap:
                        "8px",

                      padding:
                        "13px 20px",
                    }}
                  >

                    <Save
                      size={18}
                    />

                    {saving
                      ? "Saving..."
                      : "Save Code"}

                  </button>


                  {/* RUN CODE */}

                  <button
                    onClick={
                      handleRunCode
                    }
                    disabled={
                      actionsDisabled
                    }
                    className="border border-gray-400 bg-white text-gray-800 rounded-lg font-semibold hover:bg-gray-50 transition flex items-center disabled:opacity-50"
                    style={{
                      gap:
                        "8px",

                      padding:
                        "13px 20px",
                    }}
                  >

                    <Play
                      size={18}
                    />

                    {running
                      ? "Running..."
                      : "Run Code"}

                  </button>


                  {/* SUBMIT SOLUTION */}

                  <button
                    onClick={
                      handleSubmitSolution
                    }
                    disabled={
                      actionsDisabled
                    }
                    className="bg-[#52627a] text-white rounded-lg font-semibold hover:opacity-90 transition flex items-center disabled:opacity-50"
                    style={{
                      gap:
                        "8px",

                      padding:
                        "13px 20px",
                    }}
                  >

                    <Send
                      size={18}
                    />

                    {submittingSolution
                      ? "Submitting..."
                      : "Submit Solution"}

                  </button>


                  {/* ABANDON ASSESSMENT */}

                  <button
                    onClick={
                      handleAbandonAssessment
                    }
                    disabled={
                      actionsDisabled
                    }
                    className="border border-red-300 bg-white text-red-600 rounded-lg font-semibold hover:bg-red-50 transition flex items-center disabled:opacity-50"
                    style={{
                      gap:
                        "8px",

                      padding:
                        "13px 20px",
                    }}
                  >

                    <XCircle
                      size={18}
                    />

                    {abandoningAssessment
                      ? "Abandoning..."
                      : "Abandon Assessment"}

                  </button>

                </div>


                {/* RIGHT NAVIGATION */}

                <div
                  className="flex items-center"
                  style={{
                    gap:
                      "12px",
                  }}
                >

                  {/* PREVIOUS */}

                  <button
                    onClick={
                      handlePrevious
                    }
                    disabled={
                      currentIndex ===
                        0 ||
                      actionsDisabled
                    }
                    className="border border-gray-400 bg-white text-gray-800 rounded-lg font-semibold hover:bg-gray-50 transition flex items-center disabled:opacity-40"
                    style={{
                      gap:
                        "8px",

                      padding:
                        "13px 20px",
                    }}
                  >

                    <ArrowLeft
                      size={18}
                    />

                    Previous

                  </button>


                  {/* NEXT / SUBMIT */}

                  {currentIndex <
                  questions.length -
                    1 ? (

                    <button
                      onClick={
                        handleNext
                      }
                      disabled={
                        actionsDisabled
                      }
                      className="bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition flex items-center disabled:opacity-50"
                      style={{
                        gap:
                          "8px",

                        padding:
                          "13px 24px",
                      }}
                    >

                      Next

                      <ArrowRight
                        size={18}
                      />

                    </button>

                  ) : (

                    <button
                      onClick={
                        handleSubmitAssessment
                      }
                      disabled={
                        actionsDisabled
                      }
                      className="bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition flex items-center disabled:opacity-50"
                      style={{
                        gap:
                          "8px",

                        padding:
                          "13px 24px",
                      }}
                    >

                      <Send
                        size={18}
                      />

                      {submittingAssessment
                        ? "Submitting..."
                        : "Submit Assessment"}

                    </button>

                  )}

                </div>

              </div>

            </div>


            {/* =============================================
                ERROR
            ============================================= */}

            {error && (

              <div
                className="bg-red-50 border border-red-200 text-red-700 rounded-lg"
                style={{
                  marginTop:
                    "24px",

                  padding:
                    "16px 18px",
                }}
              >

                {error}

              </div>

            )}


            {/* =============================================
                FOOTER
            ============================================= */}

            <div
              className="flex items-center justify-between"
              style={{
                marginTop:
                  "24px",
              }}
            >

              <button
                onClick={
                  handleAbandonAssessment
                }
                disabled={
                  actionsDisabled
                }
                className="text-sm font-semibold text-red-600 hover:text-red-700 transition flex items-center disabled:opacity-50"
                style={{
                  gap:
                    "7px",
                }}
              >

                <XCircle
                  size={17}
                />

                Exit Assessment

              </button>


              <div className="flex items-center text-sm text-gray-500">

                <CheckCircle2
                  size={16}
                  className="text-green-600"
                  style={{
                    marginRight:
                      "6px",
                  }}
                />

                Progress saved

              </div>

            </div>

          </div>

        </section>

      </main>

    </div>
  );
}


export default CodingTest;