import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Clock3,
  HelpCircle,
  LogOut,
} from "lucide-react";

import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  saveTechnicalAnswer,
  submitTechnicalAssessment,
  abandonTechnicalAssessment,
} from "../../api/technicalApi";


function TechnicalTest() {
  const navigate = useNavigate();

  // =========================================================
  // ASSESSMENT
  // =========================================================

  const [assessment, setAssessment] = useState(null);

  // =========================================================
  // QUESTION
  // =========================================================

  const [currentQuestion, setCurrentQuestion] = useState(0);

  // =========================================================
  // ANSWERS
  // =========================================================

  const [answers, setAnswers] = useState({});

  // =========================================================
  // MARKED QUESTIONS
  // =========================================================

  const [markedQuestions, setMarkedQuestions] = useState({});

  // =========================================================
  // TIMER
  // =========================================================

  const [timeLeft, setTimeLeft] = useState(0);

  // =========================================================
  // SUBMISSION
  // =========================================================

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // =========================================================
  // ANSWER SAVING
  // =========================================================

  const [savingAnswer, setSavingAnswer] = useState(false);

  // =========================================================
  // ABANDON
  // =========================================================

  const [isAbandoning, setIsAbandoning] = useState(false);
  const [showAbandonConfirm, setShowAbandonConfirm] =
    useState(false);

  // =========================================================
  // ERROR
  // =========================================================

  const [submitError, setSubmitError] = useState("");

  // =========================================================
  // SUCCESS MESSAGE
  // =========================================================

  const [saveMessage, setSaveMessage] = useState("");


  // =========================================================
  // LOAD ASSESSMENT
  // =========================================================

  useEffect(() => {
    try {
      const storedAssessment =
        sessionStorage.getItem(
          "technical_assessment"
        );

      if (!storedAssessment) {
        navigate("/technical/instructions");
        return;
      }

      const assessmentData =
        JSON.parse(storedAssessment);

      if (
        !assessmentData ||
        !assessmentData.assessment_id ||
        !assessmentData.questions ||
        assessmentData.questions.length === 0
      ) {
        navigate("/technical/instructions");
        return;
      }

      setAssessment(assessmentData);


      // =====================================================
      // RESTORE ANSWERS
      // =====================================================

      const storedAnswers =
        sessionStorage.getItem(
          "technical_answers"
        );

      if (storedAnswers) {
        try {
          setAnswers(
            JSON.parse(storedAnswers)
          );
        } catch (answerError) {
          console.error(
            "Failed to restore saved answers:",
            answerError
          );
        }
      }


      // =====================================================
      // RESTORE MARKED QUESTIONS
      // =====================================================

      const storedMarkedQuestions =
        sessionStorage.getItem(
          "technical_marked_questions"
        );

      if (storedMarkedQuestions) {
        try {
          setMarkedQuestions(
            JSON.parse(
              storedMarkedQuestions
            )
          );
        } catch (markedError) {
          console.error(
            "Failed to restore marked questions:",
            markedError
          );
        }
      }


      // =====================================================
      // PERSIST ASSESSMENT START TIME
      // =====================================================

      const timerStorageKey =
        `technical_assessment_start_${assessmentData.assessment_id}`;

      let startTime =
        sessionStorage.getItem(
          timerStorageKey
        );


      // -----------------------------------------------------
      // FIRST TIME OPENING THIS ASSESSMENT
      // -----------------------------------------------------

      if (!startTime) {
        startTime =
          Date.now().toString();

        sessionStorage.setItem(
          timerStorageKey,
          startTime
        );
      }


      // =====================================================
      // CALCULATE REMAINING TIME
      // =====================================================

      const duration =
        Number(
          assessmentData.duration || 0
        );


      const elapsedSeconds =
        Math.floor(
          (
            Date.now() -
            Number(startTime)
          ) / 1000
        );


      const remainingSeconds =
        Math.max(
          duration -
            elapsedSeconds,
          0
        );


      setTimeLeft(
        remainingSeconds
      );


      console.log(
        "Technical assessment timer:",
        {
          assessmentId:
            assessmentData.assessment_id,

          duration,

          startTime,

          elapsedSeconds,

          remainingSeconds,
        }
      );

    } catch (error) {
      console.error(
        "Failed to load technical assessment:",
        error
      );

      navigate(
        "/technical/instructions"
      );
    }
  }, [navigate]);


  // =========================================================
  // SAVE ANSWERS TO SESSION STORAGE
  // =========================================================

  useEffect(() => {
    sessionStorage.setItem(
      "technical_answers",
      JSON.stringify(answers)
    );
  }, [answers]);


  // =========================================================
  // SAVE MARKED QUESTIONS TO SESSION STORAGE
  // =========================================================

  useEffect(() => {
    sessionStorage.setItem(
      "technical_marked_questions",
      JSON.stringify(
        markedQuestions
      )
    );
  }, [markedQuestions]);


  // =========================================================
  // QUESTIONS
  // =========================================================

  const questions =
    assessment?.questions || [];


  // =========================================================
  // CURRENT QUESTION
  // =========================================================

  const question =
    questions[currentQuestion];


  // =========================================================
  // OPTIONS
  // =========================================================

  const options = question
    ? [
        question.option_a,
        question.option_b,
        question.option_c,
        question.option_d,
      ].filter(
        (option) =>
          option !== null &&
          option !== undefined &&
          option !== ""
      )
    : [];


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
        return (
          technology ||
          "Technical"
        );
    }
  };


  // =========================================================
  // QUESTION TYPE NAME
  // =========================================================

  const getQuestionTypeName = (
    questionType
  ) => {
    switch (questionType) {
      case "MCQ":
        return "Multiple Choice";

      case "MULTI_SELECT":
        return "Multiple Select";

      case "SCENARIO_BASED":
        return "Scenario Based";

      default:
        return (
          questionType ||
          "Question"
        );
    }
  };


  // =========================================================
  // MULTI SELECT
  // =========================================================

  const isMultiSelect =
    question?.question_type ===
    "MULTI_SELECT";


  // =========================================================
  // SUBMIT ASSESSMENT
  // =========================================================

  const handleSubmit =
    useCallback(async () => {

      if (
        isSubmitted ||
        isSubmitting ||
        !assessment?.assessment_id
      ) {
        return;
      }


      try {
        setSubmitError("");
        setIsSubmitting(true);


        console.log(
          "Submitting technical assessment:",
          assessment.assessment_id
        );


        const result =
          await submitTechnicalAssessment(
            assessment.assessment_id
          );


        console.log(
          "Technical assessment submitted successfully:",
          result
        );


        // ---------------------------------------------------
        // STORE RESULT
        // ---------------------------------------------------

        sessionStorage.setItem(
          "technical_result",
          JSON.stringify({
            ...result,
            technology:
              assessment.technology,
          })
        );


        // ---------------------------------------------------
        // REMOVE ACTIVE ASSESSMENT
        // ---------------------------------------------------

        sessionStorage.removeItem(
          "technical_assessment"
        );


        sessionStorage.removeItem(
          "technical_answers"
        );


        sessionStorage.removeItem(
          "technical_marked_questions"
        );


        // ---------------------------------------------------
        // REMOVE TIMER
        // ---------------------------------------------------

        sessionStorage.removeItem(
          `technical_assessment_start_${assessment.assessment_id}`
        );


        setIsSubmitted(true);


        // ---------------------------------------------------
        // GO TO RESULT
        // ---------------------------------------------------

        navigate(
          "/technical/result"
        );

      } catch (error) {
        console.error(
          "Failed to submit technical assessment:",
          error
        );


        console.error(
          "Backend response:",
          error?.response?.data
        );


        setSubmitError(
          error?.response?.data
            ?.detail ||
            "Unable to submit the assessment. Please try again."
        );


        setIsSubmitting(false);
      }

    }, [
      assessment,
      isSubmitted,
      isSubmitting,
      navigate,
    ]);


  // =========================================================
  // ABANDON ASSESSMENT
  // =========================================================

  const handleAbandon =
    useCallback(async () => {

      if (
        isAbandoning ||
        isSubmitted ||
        isSubmitting ||
        !assessment?.assessment_id
      ) {
        return;
      }


      try {
        setIsAbandoning(true);
        setSubmitError("");


        const response =
          await abandonTechnicalAssessment(
            assessment.assessment_id
          );


        console.log(
          "Technical assessment abandoned:",
          response
        );


        // ---------------------------------------------------
        // REMOVE SESSION DATA
        // ---------------------------------------------------

        sessionStorage.removeItem(
          "technical_assessment"
        );


        sessionStorage.removeItem(
          "technical_answers"
        );


        sessionStorage.removeItem(
          "technical_marked_questions"
        );


        sessionStorage.removeItem(
          "technical_result"
        );


        // ---------------------------------------------------
        // REMOVE TIMER
        // ---------------------------------------------------

        sessionStorage.removeItem(
          `technical_assessment_start_${assessment.assessment_id}`
        );


        navigate("/dashboard");

      } catch (error) {
        console.error(
          "Failed to abandon technical assessment:",
          error
        );


        console.error(
          "Backend response:",
          error?.response?.data
        );


        setSubmitError(
          error?.response?.data
            ?.detail ||
            "Unable to exit the assessment. Please try again."
        );


        setIsAbandoning(false);
      }

    }, [
      assessment,
      isAbandoning,
      isSubmitted,
      isSubmitting,
      navigate,
    ]);


  // =========================================================
  // TIMER
  // =========================================================

  useEffect(() => {

    if (
      !assessment ||
      isSubmitted ||
      isSubmitting
    ) {
      return;
    }


    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }


    const timer =
      setInterval(() => {

        setTimeLeft(
          (previousTime) => {

            if (
              previousTime <= 1
            ) {
              clearInterval(
                timer
              );

              return 0;
            }


            return (
              previousTime - 1
            );
          }
        );

      }, 1000);


    return () =>
      clearInterval(timer);

  }, [
    assessment,
    timeLeft,
    isSubmitted,
    isSubmitting,
    handleSubmit,
  ]);


  // =========================================================
  // TIMER FORMAT
  // =========================================================

  const minutes =
    Math.floor(
      timeLeft / 60
    );


  const seconds =
    timeLeft % 60;


  const formattedTime =
    `${String(minutes).padStart(
      2,
      "0"
    )}:${String(seconds).padStart(
      2,
      "0"
    )}`;


  const isTimeLow =
    timeLeft <= 5 * 60;


  // =========================================================
  // SELECT ANSWER
  // =========================================================

  const handleSelectOption =
    async (optionIndex) => {

      if (
        isSubmitted ||
        isSubmitting ||
        !question ||
        !assessment
      ) {
        return;
      }


      const selectedOption =
        String.fromCharCode(
          65 + optionIndex
        );


      let updatedAnswer;


      // =====================================================
      // MULTI SELECT
      // =====================================================

      if (isMultiSelect) {

        const existingAnswer =
          answers[question.id] ||
          "";


        const existingOptions =
          existingAnswer
            ? existingAnswer
                .split(",")
                .filter(Boolean)
            : [];


        if (
          existingOptions.includes(
            selectedOption
          )
        ) {

          updatedAnswer =
            existingOptions
              .filter(
                (option) =>
                  option !==
                  selectedOption
              )
              .join(",");

        } else {

          updatedAnswer =
            [
              ...existingOptions,
              selectedOption,
            ]
              .sort()
              .join(",");
        }

      } else {

        updatedAnswer =
          selectedOption;
      }


      // =====================================================
      // UPDATE UI IMMEDIATELY
      // =====================================================

      setAnswers(
        (previousAnswers) => ({
          ...previousAnswers,

          [question.id]:
            updatedAnswer,
        })
      );


      setSubmitError("");
      setSaveMessage("");


      // =====================================================
      // SAVE TO BACKEND
      // =====================================================

      if (!updatedAnswer) {
        return;
      }


      setSavingAnswer(true);


      try {

        console.log(
          "Saving technical answer:",
          {
            assessment_id:
              assessment.assessment_id,

            question_id:
              question.id,

            selected_answer:
              updatedAnswer,
          }
        );


        const response =
          await saveTechnicalAnswer({
            assessment_id:
              assessment.assessment_id,

            question_id:
              question.id,

            selected_answer:
              updatedAnswer,
          });


        console.log(
          "Technical answer saved successfully:",
          response
        );


        setSaveMessage(
          "Answer saved"
        );


        setTimeout(() => {
          setSaveMessage("");
        }, 1500);

      } catch (error) {

        console.error(
          "Failed to save technical answer:",
          error
        );


        console.error(
          "Backend response:",
          error?.response?.data
        );


        setSubmitError(
          error?.response?.data
            ?.detail ||
            "Unable to save your answer. Please try again."
        );

      } finally {

        setSavingAnswer(false);
      }
    };


  // =========================================================
  // CLEAR ANSWER
  // =========================================================
  //
  // IMPORTANT:
  // The backend requires selected_answer to have
  // at least one character.
  //
  // Therefore clearing is LOCAL only.
  //
  // =========================================================

  const handleClearSelection =
    () => {

      if (
        isSubmitted ||
        isSubmitting ||
        !question
      ) {
        return;
      }


      setAnswers(
        (previousAnswers) => {

          const updatedAnswers =
            {
              ...previousAnswers,
            };


          delete updatedAnswers[
            question.id
          ];


          return updatedAnswers;
        }
      );


      setSubmitError("");
    };


  // =========================================================
  // MARK / UNMARK
  // =========================================================

  const handleToggleMark =
    () => {

      if (
        isSubmitted ||
        isSubmitting ||
        !question
      ) {
        return;
      }


      setMarkedQuestions(
        (previousMarked) => ({
          ...previousMarked,

          [question.id]:
            !previousMarked[
              question.id
            ],
        })
      );
    };


  // =========================================================
  // NEXT
  // =========================================================

  const handleNext = () => {

    if (
      currentQuestion <
        questions.length - 1 &&
      !isSubmitted &&
      !isSubmitting
    ) {

      setCurrentQuestion(
        (previousQuestion) =>
          previousQuestion + 1
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };


  // =========================================================
  // PREVIOUS
  // =========================================================

  const handlePrevious = () => {

    if (
      currentQuestion > 0 &&
      !isSubmitted &&
      !isSubmitting
    ) {

      setCurrentQuestion(
        (previousQuestion) =>
          previousQuestion - 1
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };


  // =========================================================
  // QUESTION NAVIGATION
  // =========================================================

  const handleQuestionChange =
    (index) => {

      if (
        isSubmitted ||
        isSubmitting
      ) {
        return;
      }


      setCurrentQuestion(
        index
      );


      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    };


  // =========================================================
  // PROGRESS
  // =========================================================

  const progressPercentage =
    questions.length > 0
      ? (
          (currentQuestion + 1) /
          questions.length
        ) * 100
      : 0;


  // =========================================================
  // ANSWERED COUNT
  // =========================================================

  const answeredCount =
    Object.values(
      answers
    ).filter(
      (answer) =>
        answer &&
        answer.length > 0
    ).length;


  // =========================================================
  // LOADING
  // =========================================================

  if (
    !assessment ||
    !question
  ) {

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
            Loading assessment...
          </p>

          <p
            className="text-gray-500"
            style={{
              marginTop: "8px",
              fontSize: "14px",
            }}
          >
            Please wait while your technical
            assessment is loaded.
          </p>

        </div>

      </div>
    );
  }


  // =========================================================
  // MAIN UI
  // =========================================================

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-[#111111]">

      {/* =====================================================
          TOP BAR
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


        {/* CENTER */}

        <div
          className="flex items-center"
          style={{
            gap: "22px",
          }}
        >

          {/* TIMER */}

          <div
            className="flex items-center rounded-full"
            style={{
              gap: "8px",
              padding: "7px 14px",
              backgroundColor:
                isTimeLow
                  ? "#fee2e2"
                  : "#dceaff",
            }}
          >

            <Clock3
              style={{
                width: "17px",
                height: "17px",
                color:
                  isTimeLow
                    ? "#dc2626"
                    : "#52627a",
              }}
            />

            <span
              className="font-medium"
              style={{
                fontSize: "14px",
                color:
                  isTimeLow
                    ? "#dc2626"
                    : "#52627a",
              }}
            >
              {formattedTime}
            </span>

          </div>


          {/* DIVIDER */}

          <div
            className="bg-gray-300"
            style={{
              width: "1px",
              height: "24px",
            }}
          />


          {/* TECHNOLOGY */}

          <span
            className="text-gray-600"
            style={{
              fontSize: "14px",
            }}
          >
            Technology:{" "}

            <span className="font-semibold text-gray-800">
              {getTechnologyName(
                assessment.technology
              )}
            </span>
          </span>

        </div>


        {/* RIGHT */}

        <div
          className="flex items-center"
          style={{
            gap: "20px",
          }}
        >

          {/* HELP */}

          <div
            className="flex items-center text-gray-600"
            style={{
              gap: "8px",
            }}
          >

            <HelpCircle
              style={{
                width: "20px",
                height: "20px",
              }}
            />

            <span
              style={{
                fontSize: "14px",
              }}
            >
              Help
            </span>

          </div>


          {/* EXIT */}

          <button
            onClick={() =>
              setShowAbandonConfirm(
                true
              )
            }
            disabled={
              isAbandoning ||
              isSubmitting ||
              isSubmitted
            }
            className="flex items-center text-red-600 hover:text-red-700 transition"
            style={{
              gap: "6px",
              fontSize: "14px",
              fontWeight: "600",
              opacity:
                isAbandoning ||
                isSubmitting ||
                isSubmitted
                  ? 0.5
                  : 1,
            }}
          >

            <LogOut
              style={{
                width: "18px",
                height: "18px",
              }}
            />

            Exit

          </button>


          {/* SUBMIT */}

          <button
            onClick={
              handleSubmit
            }
            disabled={
              isSubmitted ||
              isSubmitting ||
              isAbandoning
            }
            className="bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition"
            style={{
              padding:
                "10px 22px",
              opacity:
                isSubmitted ||
                isSubmitting ||
                isAbandoning
                  ? 0.6
                  : 1,
            }}
          >

            {isSubmitting
              ? "Submitting..."
              : isSubmitted
              ? "Submitted"
              : "Submit"}

          </button>

        </div>

      </header>


      {/* =====================================================
          PROGRESS BAR
      ===================================================== */}

      <div
        className="w-full bg-gray-200"
        style={{
          height: "4px",
        }}
      >

        <div
          className="bg-blue-500 transition-all duration-300"
          style={{
            width:
              `${progressPercentage}%`,
            height: "4px",
          }}
        />

      </div>


      {/* =====================================================
          MAIN
      ===================================================== */}

      <main
        className="mx-auto"
        style={{
          maxWidth: "1400px",
          padding:
            "32px 34px 70px",
        }}
      >

        <div
          className="grid grid-cols-1 lg:grid-cols-[1fr_150px]"
          style={{
            gap: "32px",
          }}
        >

          {/* =================================================
              QUESTION AREA
          ================================================= */}

          <section>

            <div
              className="bg-white border border-gray-300 rounded-xl"
              style={{
                padding:
                  "44px 40px",
              }}
            >

              {/* QUESTION NUMBER */}

              <div
                className="flex items-center justify-between"
                style={{
                  marginBottom:
                    "14px",
                }}
              >

                <p
                  className="uppercase font-semibold text-gray-500"
                  style={{
                    fontSize: "13px",
                    letterSpacing:
                      "0.08em",
                  }}
                >
                  Question{" "}
                  {currentQuestion + 1}{" "}
                  of{" "}
                  {questions.length}
                </p>


                {/* MARK */}

                <button
                  onClick={
                    handleToggleMark
                  }
                  disabled={
                    isSubmitted ||
                    isSubmitting
                  }
                  className="flex items-center font-medium"
                  style={{
                    gap: "8px",
                    color:
                      markedQuestions[
                        question.id
                      ]
                        ? "#2563eb"
                        : "#4b5563",
                    fontSize:
                      "14px",
                  }}
                >

                  <Bookmark
                    fill={
                      markedQuestions[
                        question.id
                      ]
                        ? "currentColor"
                        : "none"
                    }
                    style={{
                      width: "19px",
                      height: "19px",
                    }}
                  />

                  {markedQuestions[
                    question.id
                  ]
                    ? "Marked"
                    : "Mark"}

                </button>

              </div>


              {/* QUESTION TYPE */}

              <div
                className="flex items-center"
                style={{
                  gap: "10px",
                  marginBottom:
                    "18px",
                }}
              >

                <span
                  className="rounded-full bg-blue-50 text-blue-700 font-medium"
                  style={{
                    padding:
                      "5px 10px",
                    fontSize:
                      "12px",
                  }}
                >
                  {getQuestionTypeName(
                    question.question_type
                  )}
                </span>


                <span
                  className="rounded-full bg-gray-100 text-gray-600 font-medium"
                  style={{
                    padding:
                      "5px 10px",
                    fontSize:
                      "12px",
                  }}
                >
                  {question.difficulty}
                </span>


                <span
                  className="text-gray-500"
                  style={{
                    fontSize:
                      "12px",
                  }}
                >
                  {question.marks} mark
                  {question.marks !==
                  1
                    ? "s"
                    : ""}
                </span>

              </div>


              {/* QUESTION */}

              <h1
                className="font-bold text-gray-950"
                style={{
                  fontSize:
                    "30px",
                  lineHeight:
                    "1.35",
                  marginBottom:
                    "28px",
                }}
              >
                {question.question}
              </h1>


              {/* MULTI SELECT */}

              {isMultiSelect && (
                <p
                  className="text-gray-500"
                  style={{
                    fontSize:
                      "13px",
                    marginBottom:
                      "14px",
                  }}
                >
                  Select all answers that
                  apply.
                </p>
              )}


              {/* OPTIONS */}

              <div
                className="flex flex-col"
                style={{
                  gap: "14px",
                }}
              >

                {options.map(
                  (
                    option,
                    index
                  ) => {

                    const optionLetter =
                      String.fromCharCode(
                        65 + index
                      );


                    const currentAnswer =
                      answers[
                        question.id
                      ] || "";


                    const selectedOptions =
                      currentAnswer
                        ? currentAnswer
                            .split(",")
                            .filter(
                              Boolean
                            )
                        : [];


                    const isSelected =
                      selectedOptions.includes(
                        optionLetter
                      );


                    return (
                      <button
                        key={`${question.id}-${index}`}
                        onClick={() =>
                          handleSelectOption(
                            index
                          )
                        }
                        disabled={
                          isSubmitted ||
                          isSubmitting
                        }
                        className="w-full text-left rounded-lg border transition"
                        style={{
                          padding:
                            "18px 20px",

                          borderColor:
                            isSelected
                              ? "#111111"
                              : "#d1d5db",

                          backgroundColor:
                            isSelected
                              ? "#dceaff"
                              : "#ffffff",

                          cursor:
                            isSubmitting
                              ? "not-allowed"
                              : "pointer",
                        }}
                      >

                        <div
                          className="flex items-center"
                          style={{
                            gap: "14px",
                          }}
                        >

                          {/* OPTION INDICATOR */}

                          <div
                            className={
                              isMultiSelect
                                ? "border flex items-center justify-center shrink-0"
                                : "rounded-full border flex items-center justify-center shrink-0"
                            }
                            style={{
                              width:
                                "21px",
                              height:
                                "21px",

                              borderColor:
                                isSelected
                                  ? "#111111"
                                  : "#9ca3af",

                              backgroundColor:
                                isSelected
                                  ? "#111111"
                                  : "#ffffff",
                            }}
                          >

                            {isSelected && (
                              <span
                                className="text-white font-bold"
                                style={{
                                  fontSize:
                                    "12px",
                                  lineHeight:
                                    "1",
                                }}
                              >
                                ✓
                              </span>
                            )}

                          </div>


                          {/* LETTER */}

                          <span
                            className="font-semibold text-gray-500"
                            style={{
                              width:
                                "22px",
                              fontSize:
                                "14px",
                            }}
                          >
                            {optionLetter}.
                          </span>


                          {/* TEXT */}

                          <span
                            className="text-gray-800"
                            style={{
                              fontSize:
                                "15px",
                              lineHeight:
                                "1.5",
                            }}
                          >
                            {option}
                          </span>

                        </div>

                      </button>
                    );
                  }
                )}

              </div>


              {/* CLEAR */}

              {answers[
                question.id
              ] && (
                <div
                  className="flex justify-end"
                  style={{
                    marginTop:
                      "16px",
                  }}
                >

                  <button
                    onClick={
                      handleClearSelection
                    }
                    disabled={
                      isSubmitted ||
                      isSubmitting
                    }
                    className="text-gray-500 hover:text-gray-800 transition"
                    style={{
                      fontSize:
                        "13px",
                    }}
                  >
                    Clear selection
                  </button>

                </div>
              )}


              {/* SAVE STATUS */}

              <div
                className="text-right"
                style={{
                  minHeight:
                    "20px",
                  marginTop:
                    "10px",
                }}
              >

                {savingAnswer && (
                  <span
                    className="text-gray-400"
                    style={{
                      fontSize:
                        "12px",
                    }}
                  >
                    Saving answer...
                  </span>
                )}


                {!savingAnswer &&
                  saveMessage && (
                    <span
                      className="text-green-600"
                      style={{
                        fontSize:
                          "12px",
                      }}
                    >
                      ✓{" "}
                      {saveMessage}
                    </span>
                  )}

              </div>

            </div>


            {/* =================================================
                NAVIGATION
            ================================================= */}

            <div
              className="flex items-center justify-between"
              style={{
                marginTop:
                  "24px",
              }}
            >

              {/* PREVIOUS */}

              <button
                onClick={
                  handlePrevious
                }
                disabled={
                  currentQuestion ===
                    0 ||
                  isSubmitted ||
                  isSubmitting
                }
                className="bg-white border border-gray-800 rounded-lg flex items-center font-medium hover:bg-gray-100 transition"
                style={{
                  padding:
                    "12px 24px",
                  gap: "8px",
                  opacity:
                    currentQuestion ===
                      0 ||
                    isSubmitted ||
                    isSubmitting
                      ? 0.5
                      : 1,
                }}
              >

                <ArrowLeft
                  style={{
                    width:
                      "18px",
                    height:
                      "18px",
                  }}
                />

                Previous

              </button>


              {/* NEXT / SUBMIT */}

              {currentQuestion <
              questions.length -
                1 ? (

                <button
                  onClick={
                    handleNext
                  }
                  disabled={
                    isSubmitted ||
                    isSubmitting
                  }
                  className="bg-black text-white rounded-lg flex items-center font-semibold hover:bg-gray-800 transition"
                  style={{
                    padding:
                      "12px 26px",
                    gap: "8px",
                  }}
                >

                  Next

                  <ArrowRight
                    style={{
                      width:
                        "18px",
                      height:
                        "18px",
                    }}
                  />

                </button>

              ) : (

                <button
                  onClick={
                    handleSubmit
                  }
                  disabled={
                    isSubmitted ||
                    isSubmitting
                  }
                  className="bg-black text-white rounded-lg flex items-center font-semibold hover:bg-gray-800 transition"
                  style={{
                    padding:
                      "12px 26px",
                    gap: "8px",
                    opacity:
                      isSubmitted ||
                      isSubmitting
                        ? 0.6
                        : 1,
                  }}
                >

                  {isSubmitting
                    ? "Submitting..."
                    : "Submit Assessment"}

                  {!isSubmitting && (
                    <ArrowRight
                      style={{
                        width:
                          "18px",
                        height:
                          "18px",
                      }}
                    />
                  )}

                </button>

              )}

            </div>

          </section>


          {/* =================================================
              QUESTION PALETTE
          ================================================= */}

          <aside>

            <div
              className="bg-white border border-gray-300 rounded-xl sticky top-6"
              style={{
                padding:
                  "22px 18px",
              }}
            >

              <h2
                className="font-semibold text-gray-900"
                style={{
                  fontSize:
                    "14px",
                  marginBottom:
                    "16px",
                }}
              >
                Questions
              </h2>


              <p
                className="text-gray-500"
                style={{
                  fontSize:
                    "12px",
                  marginBottom:
                    "16px",
                }}
              >
                {answeredCount} of{" "}
                {questions.length}{" "}
                answered
              </p>


              {/* QUESTION BUTTONS */}

              <div
                className="grid grid-cols-3"
                style={{
                  gap: "8px",
                }}
              >

                {questions.map(
                  (
                    item,
                    index
                  ) => {

                    const isCurrent =
                      currentQuestion ===
                      index;


                    const isAnswered =
                      answers[
                        item.id
                      ] &&
                      answers[
                        item.id
                      ].length > 0;


                    const isMarked =
                      markedQuestions[
                        item.id
                      ];


                    return (
                      <button
                        key={item.id}
                        onClick={() =>
                          handleQuestionChange(
                            index
                          )
                        }
                        disabled={
                          isSubmitted ||
                          isSubmitting
                        }
                        className="relative rounded-lg border font-semibold transition"
                        style={{
                          height:
                            "38px",
                          fontSize:
                            "13px",

                          borderColor:
                            isCurrent
                              ? "#111111"
                              : isAnswered
                              ? "#2563eb"
                              : "#d1d5db",

                          backgroundColor:
                            isCurrent
                              ? "#111111"
                              : isAnswered
                              ? "#dceaff"
                              : "#ffffff",

                          color:
                            isCurrent
                              ? "#ffffff"
                              : isAnswered
                              ? "#1d4ed8"
                              : "#4b5563",
                        }}
                      >

                        {index + 1}


                        {isMarked && (
                          <span
                            className="absolute rounded-full bg-blue-600"
                            style={{
                              width:
                                "6px",
                              height:
                                "6px",
                              top: "4px",
                              right:
                                "4px",
                            }}
                          />
                        )}

                      </button>
                    );
                  }
                )}

              </div>


              {/* LEGEND */}

              <div
                className="border-t border-gray-200"
                style={{
                  marginTop:
                    "20px",
                  paddingTop:
                    "16px",
                }}
              >

                <div
                  className="flex items-center"
                  style={{
                    gap: "8px",
                    marginBottom:
                      "10px",
                  }}
                >

                  <span
                    className="rounded bg-black"
                    style={{
                      width:
                        "12px",
                      height:
                        "12px",
                    }}
                  />

                  <span
                    className="text-gray-500"
                    style={{
                      fontSize:
                        "11px",
                    }}
                  >
                    Current
                  </span>

                </div>


                <div
                  className="flex items-center"
                  style={{
                    gap: "8px",
                  }}
                >

                  <span
                    className="rounded bg-blue-100 border border-blue-500"
                    style={{
                      width:
                        "12px",
                      height:
                        "12px",
                    }}
                  />

                  <span
                    className="text-gray-500"
                    style={{
                      fontSize:
                        "11px",
                    }}
                  >
                    Answered
                  </span>

                </div>

              </div>


              {/* ABANDON */}

              <button
                onClick={() =>
                  setShowAbandonConfirm(
                    true
                  )
                }
                disabled={
                  isAbandoning ||
                  isSubmitting ||
                  isSubmitted
                }
                className="w-full text-red-600 border border-red-200 rounded-lg font-semibold hover:bg-red-50 transition"
                style={{
                  marginTop:
                    "20px",
                  padding:
                    "10px",
                  fontSize:
                    "12px",
                  opacity:
                    isAbandoning ||
                    isSubmitting ||
                    isSubmitted
                      ? 0.5
                      : 1,
                }}
              >
                Abandon Assessment
              </button>

            </div>

          </aside>

        </div>

      </main>


      {/* =====================================================
          ERROR
      ===================================================== */}

      {submitError && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-red-50 border border-red-200 text-red-700 rounded-lg shadow-lg z-50"
          style={{
            padding:
              "14px 20px",
            fontSize:
              "14px",
            maxWidth:
              "600px",
          }}
        >
          {submitError}
        </div>
      )}


      {/* =====================================================
          ABANDON CONFIRMATION
      ===================================================== */}

      {showAbandonConfirm && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-[60]"
          style={{
            padding:
              "24px",
          }}
        >

          <div
            className="bg-white rounded-xl border border-gray-300 shadow-xl"
            style={{
              width: "100%",
              maxWidth:
                "440px",
              padding:
                "30px",
            }}
          >

            <h2
              className="font-bold text-gray-950"
              style={{
                fontSize:
                  "22px",
              }}
            >
              Exit Assessment?
            </h2>


            <p
              className="text-gray-600"
              style={{
                marginTop:
                  "12px",
                fontSize:
                  "14px",
                lineHeight:
                  "1.6",
              }}
            >
              Are you sure you want to exit
              this technical assessment?
              Your current assessment will
              be abandoned.
            </p>


            <div
              className="flex justify-end"
              style={{
                gap: "12px",
                marginTop:
                  "26px",
              }}
            >

              <button
                onClick={() =>
                  setShowAbandonConfirm(
                    false
                  )
                }
                disabled={
                  isAbandoning
                }
                className="bg-white border border-gray-800 rounded-lg font-medium hover:bg-gray-100 transition"
                style={{
                  padding:
                    "11px 20px",
                }}
              >
                Cancel
              </button>


              <button
                onClick={
                  handleAbandon
                }
                disabled={
                  isAbandoning
                }
                className="bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition"
                style={{
                  padding:
                    "11px 20px",
                  opacity:
                    isAbandoning
                      ? 0.6
                      : 1,
                }}
              >

                {isAbandoning
                  ? "Exiting..."
                  : "Exit Assessment"}

              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}


export default TechnicalTest;