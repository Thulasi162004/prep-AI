import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Calculator as CalculatorIcon,
  Clock3,
  HelpCircle,
  LogOut,
} from "lucide-react";

import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  saveAptitudeAnswer,
  submitAptitudeAssessment,
  abandonAptitudeAssessment,
} from "../../api/aptitudeApi";

import Calculator from "../../components/assessment/Calculator";

function AptitudeTest() {
  const navigate = useNavigate();

  // ================= ASSESSMENT =================

  const [assessment, setAssessment] = useState(null);

  // ================= QUESTION =================

  const [currentQuestion, setCurrentQuestion] = useState(0);

  // ================= ANSWERS =================

  const [answers, setAnswers] = useState({});

  // ================= MARKED QUESTIONS =================

  const [markedQuestions, setMarkedQuestions] = useState({});

  // ================= TIMER =================

  const [timeLeft, setTimeLeft] = useState(0);

  // ================= CALCULATOR =================

  const [showCalculator, setShowCalculator] = useState(false);

  // ================= SUBMISSION =================

  const [isSubmitted, setIsSubmitted] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // ================= ANSWER SAVING =================

  const [savingAnswer, setSavingAnswer] = useState(false);

  // ================= ABANDON =================

  const [isAbandoning, setIsAbandoning] = useState(false);

  const [showAbandonConfirm, setShowAbandonConfirm] = useState(false);

  // ================= ERROR =================

  const [submitError, setSubmitError] = useState("");

  // =========================================================
  // LOAD ASSESSMENT
  // =========================================================

  useEffect(() => {
    try {
      const storedAssessment =
        sessionStorage.getItem("aptitude_assessment");

      if (!storedAssessment) {
        navigate("/aptitude/instructions");
        return;
      }

      const assessmentData = JSON.parse(storedAssessment);

      if (
        !assessmentData ||
        !assessmentData.assessment_id ||
        !assessmentData.questions ||
        assessmentData.questions.length === 0
      ) {
        navigate("/aptitude/instructions");
        return;
      }

      setAssessment(assessmentData);

      // Backend duration is in seconds.
      // Example: 1800 = 30 minutes.
      setTimeLeft(assessmentData.duration);
    } catch (error) {
      console.error(
        "Failed to load aptitude assessment:",
        error
      );

      navigate("/aptitude/instructions");
    }
  }, [navigate]);

  // =========================================================
  // QUESTIONS
  // =========================================================

  const questions = assessment?.questions || [];

  // =========================================================
  // CURRENT QUESTION
  // =========================================================

  const question = questions[currentQuestion];

  // =========================================================
  // OPTIONS
  // =========================================================

  const options = question
    ? [
        question.option_a,
        question.option_b,
        question.option_c,
        question.option_d,
      ]
    : [];

  // =========================================================
  // SECTION NAME
  // =========================================================

  const getSectionName = (category) => {
    switch (category) {
      case "QUANTITATIVE":
        return "Quantitative Aptitude";

      case "VERBAL":
        return "Verbal Ability";

      case "LOGICAL":
        return "Logical Reasoning";

      case "REASONING":
        return "Logical Reasoning";

      default:
        return category || "Aptitude";
    }
  };

  // =========================================================
  // SUBMIT ASSESSMENT
  // =========================================================

  const handleSubmit = useCallback(async () => {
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
        "Submitting assessment:",
        assessment.assessment_id
      );

      const result = await submitAptitudeAssessment(
        assessment.assessment_id
      );

      console.log(
        "Assessment submitted successfully:",
        result
      );

      sessionStorage.setItem(
        "aptitude_result",
        JSON.stringify(result)
      );

      setIsSubmitted(true);

      sessionStorage.removeItem(
        "aptitude_assessment"
      );

      navigate("/aptitude/result");
    } catch (error) {
      console.error(
        "Failed to submit aptitude assessment:",
        error
      );

      setSubmitError(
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

  const handleAbandon = useCallback(async () => {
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

      console.log(
        "Abandoning assessment:",
        assessment.assessment_id
      );

      const response =
        await abandonAptitudeAssessment(
          assessment.assessment_id
        );

      console.log(
        "Assessment abandoned successfully:",
        response
      );

      // Remove active assessment
      sessionStorage.removeItem(
        "aptitude_assessment"
      );

      // Remove any old result
      sessionStorage.removeItem(
        "aptitude_result"
      );

      // Go back to dashboard
      navigate("/dashboard");
    } catch (error) {
      console.error(
        "Failed to abandon aptitude assessment:",
        error
      );

      setSubmitError(
        "Unable to exit the assessment. Please try again."
      );

      setIsAbandoning(false);
      setShowAbandonConfirm(false);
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
    if (!assessment || isSubmitted) {
      return;
    }

    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((previousTime) => {
        if (previousTime <= 1) {
          clearInterval(timer);
          return 0;
        }

        return previousTime - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [
    assessment,
    timeLeft,
    isSubmitted,
    handleSubmit,
  ]);

  // =========================================================
  // TIMER FORMAT
  // =========================================================

  const minutes = Math.floor(timeLeft / 60);

  const seconds = timeLeft % 60;

  const formattedTime =
    `${String(minutes).padStart(2, "0")}:${String(
      seconds
    ).padStart(2, "0")}`;

  const isTimeLow = timeLeft <= 5 * 60;

  // =========================================================
  // SELECT ANSWER
  // =========================================================

  const handleSelectOption = async (optionIndex) => {
    if (
      isSubmitted ||
      isSubmitting ||
      !question ||
      !assessment ||
      savingAnswer
    ) {
      return;
    }

    const selectedOption =
      String.fromCharCode(65 + optionIndex);

    // Update UI immediately
    setAnswers((previousAnswers) => ({
      ...previousAnswers,
      [question.id]: optionIndex,
    }));

    setSavingAnswer(true);

    try {
      const response =
        await saveAptitudeAnswer({
          assessment_id:
            assessment.assessment_id,

          question_id:
            question.id,

          selected_option:
            selectedOption,
        });

      console.log(
        "Answer saved successfully:",
        response
      );
    } catch (error) {
      console.error(
        "Failed to save aptitude answer:",
        error
      );
    } finally {
      setSavingAnswer(false);
    }
  };

  // =========================================================
  // CLEAR ANSWER
  // =========================================================

  const handleClearSelection = () => {
    if (
      isSubmitted ||
      isSubmitting ||
      !question
    ) {
      return;
    }

    setAnswers((previousAnswers) => {
      const updatedAnswers = {
        ...previousAnswers,
      };

      delete updatedAnswers[question.id];

      return updatedAnswers;
    });
  };

  // =========================================================
  // MARK / UNMARK
  // =========================================================

  const handleToggleMark = () => {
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
          !previousMarked[question.id],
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
    }
  };

  // =========================================================
  // QUESTION PALETTE
  // =========================================================

  const handleQuestionChange = (index) => {
    if (
      isSubmitted ||
      isSubmitting
    ) {
      return;
    }

    setCurrentQuestion(index);
  };

  // =========================================================
  // PROGRESS
  // =========================================================

  const progressPercentage =
    questions.length > 0
      ? ((currentQuestion + 1) /
          questions.length) *
        100
      : 0;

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
            Please wait while your assessment is loaded.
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

        {/* TIMER + SECTION */}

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

          {/* SECTION */}

          <span
            className="text-gray-600"
            style={{
              fontSize: "14px",
            }}
          >
            Section{" "}
            {Math.floor(
              currentQuestion / 5
            ) + 1}
            :{" "}
            {getSectionName(
              question.category
            )}
          </span>
        </div>

        {/* HELP + CALCULATOR + EXIT + SUBMIT */}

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
                width: "21px",
                height: "21px",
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

          {/* CALCULATOR */}

          <button
            onClick={() =>
              setShowCalculator(
                (previous) => !previous
              )
            }
            disabled={
              isSubmitted ||
              isSubmitting ||
              isAbandoning
            }
            className="flex items-center text-gray-700 hover:text-blue-600 transition"
            style={{
              gap: "7px",
              fontSize: "14px",
              fontWeight: "600",
              opacity:
                isSubmitted ||
                isSubmitting ||
                isAbandoning
                  ? 0.5
                  : 1,
            }}
          >
            <CalculatorIcon
              style={{
                width: "19px",
                height: "19px",
              }}
            />

            Calculator
          </button>

          {/* EXIT */}

          <button
            onClick={() =>
              setShowAbandonConfirm(true)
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
            onClick={handleSubmit}
            disabled={
              isSubmitted ||
              isSubmitting ||
              isAbandoning
            }
            className="bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition"
            style={{
              padding: "10px 22px",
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
          CALCULATOR
      ===================================================== */}

      {showCalculator && (
        <div
          className="fixed z-50"
          style={{
            top: "100px",
            right: "34px",
          }}
        >
          <div className="relative">

            {/* CLOSE BUTTON */}

            <button
              onClick={() =>
                setShowCalculator(false)
              }
              className="absolute -top-10 -right-1 w-8 h-8 rounded-full bg-gray-900 text-white flex items-center justify-center shadow-lg hover:bg-gray-700 transition z-10"
              style={{
                fontSize: "18px",
                lineHeight: "1",
              }}
              aria-label="Close calculator"
            >
              ×
            </button>

            <Calculator />

          </div>
        </div>
      )}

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
            width: `${progressPercentage}%`,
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
                padding: "44px 40px",
              }}
            >

              {/* QUESTION NUMBER + MARK */}

              <div
                className="flex items-center justify-between"
                style={{
                  marginBottom: "14px",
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
                  {currentQuestion + 1} of{" "}
                  {questions.length}
                </p>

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
                    fontSize: "14px",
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

              {/* QUESTION */}

              <h1
                className="font-bold text-gray-950"
                style={{
                  fontSize: "30px",
                  lineHeight: "1.35",
                  marginBottom: "18px",
                }}
              >
                {question.question}
              </h1>

              {/* CATEGORY + DIFFICULTY */}

              <div
                className="flex items-center"
                style={{
                  gap: "10px",
                  marginBottom: "28px",
                }}
              >
                <span
                  className="rounded-full bg-blue-50 text-blue-700 font-medium"
                  style={{
                    padding: "5px 10px",
                    fontSize: "12px",
                  }}
                >
                  {getSectionName(
                    question.category
                  )}
                </span>

                <span
                  className="rounded-full bg-gray-100 text-gray-600 font-medium"
                  style={{
                    padding: "5px 10px",
                    fontSize: "12px",
                  }}
                >
                  {question.difficulty}
                </span>

                <span
                  className="text-gray-500"
                  style={{
                    fontSize: "12px",
                  }}
                >
                  {question.marks} mark
                  {question.marks !== 1
                    ? "s"
                    : ""}
                </span>
              </div>

              {/* OPTIONS */}

              <div
                className="flex flex-col"
                style={{
                  gap: "14px",
                }}
              >
                {options.map(
                  (option, index) => {
                    const isSelected =
                      answers[
                        question.id
                      ] === index;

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
                          isSubmitting ||
                          savingAnswer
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
                        }}
                      >
                        <div
                          className="flex items-center"
                          style={{
                            gap: "14px",
                          }}
                        >
                          <div
                            className="rounded-full border flex items-center justify-center shrink-0"
                            style={{
                              width: "21px",
                              height: "21px",
                              borderColor:
                                isSelected
                                  ? "#111111"
                                  : "#9ca3af",
                            }}
                          >
                            {isSelected && (
                              <div
                                className="rounded-full bg-black"
                                style={{
                                  width: "9px",
                                  height: "9px",
                                }}
                              />
                            )}
                          </div>

                          <span
                            className={
                              isSelected
                                ? "font-semibold text-gray-950"
                                : "text-gray-700"
                            }
                            style={{
                              fontSize:
                                "16px",
                              lineHeight:
                                "1.5",
                            }}
                          >
                            Option{" "}
                            {String.fromCharCode(
                              65 + index
                            )}
                            :{" "}
                            {option}
                          </span>
                        </div>
                      </button>
                    );
                  }
                )}
              </div>

              {/* SAVING */}

              {savingAnswer && (
                <p
                  className="text-gray-500"
                  style={{
                    marginTop: "14px",
                    fontSize: "12px",
                  }}
                >
                  Saving answer...
                </p>
              )}
            </div>

            {/* ERROR */}

            {submitError && (
              <div
                className="bg-red-50 border border-red-200 text-red-700 rounded-lg"
                style={{
                  marginTop: "18px",
                  padding:
                    "14px 18px",
                  fontSize: "14px",
                }}
              >
                {submitError}
              </div>
            )}

            {/* NAVIGATION */}

            <div
              className="flex items-center justify-between"
              style={{
                marginTop: "28px",
              }}
            >

              {/* PREVIOUS */}

              <button
                onClick={
                  handlePrevious
                }
                disabled={
                  currentQuestion === 0 ||
                  isSubmitted ||
                  isSubmitting
                }
                className="bg-white border border-gray-300 rounded-lg flex items-center font-semibold transition"
                style={{
                  padding:
                    "12px 22px",
                  gap: "8px",
                }}
              >
                <ArrowLeft
                  style={{
                    width: "18px",
                    height: "18px",
                  }}
                />

                Previous
              </button>

              {/* RIGHT */}

              <div
                className="flex items-center"
                style={{
                  gap: "24px",
                }}
              >

                {/* CLEAR */}

                <button
                  onClick={
                    handleClearSelection
                  }
                  disabled={
                    isSubmitted ||
                    isSubmitting ||
                    answers[
                      question.id
                    ] === undefined
                  }
                  className="text-gray-500 hover:text-gray-900"
                  style={{
                    fontSize: "14px",
                  }}
                >
                  Clear Selection
                </button>

                {/* NEXT */}

                <button
                  onClick={handleNext}
                  disabled={
                    currentQuestion ===
                      questions.length -
                        1 ||
                    isSubmitted ||
                    isSubmitting
                  }
                  className="bg-black text-white rounded-lg flex items-center font-semibold hover:bg-gray-800 transition"
                  style={{
                    padding:
                      "12px 24px",
                    gap: "8px",
                  }}
                >
                  Next

                  <ArrowRight
                    style={{
                      width: "18px",
                      height: "18px",
                    }}
                  />
                </button>
              </div>
            </div>
          </section>

          {/* =================================================
              QUESTION PALETTE
          ================================================= */}

          <aside
            className="bg-gray-100"
            style={{
              padding:
                "24px 18px",
              minHeight: "500px",
            }}
          >
            <h2
              className="font-semibold text-gray-900"
              style={{
                fontSize: "18px",
                marginBottom: "20px",
              }}
            >
              Question Palette
            </h2>

            <div
              className="grid grid-cols-5"
              style={{
                gap: "10px",
              }}
            >
              {questions.map(
                (item, index) => {
                  const isCurrent =
                    index ===
                    currentQuestion;

                  const isAnswered =
                    answers[
                      item.id
                    ] !== undefined;

                  const isMarked =
                    markedQuestions[
                      item.id
                    ];

                  let backgroundColor =
                    "#ffffff";

                  let border =
                    "1px solid #d1d5db";

                  let color =
                    "#52627a";

                  if (isCurrent) {
                    backgroundColor =
                      "#dbeafe";

                    border =
                      "2px solid #3b82f6";

                    color =
                      "#2563eb";
                  } else if (
                    isAnswered
                  ) {
                    backgroundColor =
                      "#bfdbfe";

                    border =
                      "1px solid #93c5fd";

                    color =
                      "#1e40af";
                  } else if (
                    isMarked
                  ) {
                    border =
                      "2px solid #3b82f6";

                    color =
                      "#2563eb";
                  }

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
                      className="rounded-md flex items-center justify-center"
                      style={{
                        width: "25px",
                        height: "25px",
                        fontSize: "12px",
                        fontWeight:
                          "600",
                        backgroundColor,
                        border,
                        color,
                      }}
                    >
                      {index + 1}
                    </button>
                  );
                }
              )}
            </div>

            {/* LEGEND */}

            <div
              className="border-t border-gray-300"
              style={{
                marginTop: "28px",
                paddingTop: "22px",
              }}
            >
              <div
                className="flex items-center"
                style={{
                  gap: "9px",
                  marginBottom:
                    "12px",
                }}
              >
                <div
                  className="rounded-sm bg-blue-200"
                  style={{
                    width: "16px",
                    height: "16px",
                  }}
                />

                <span
                  className="text-gray-600"
                  style={{
                    fontSize: "12px",
                  }}
                >
                  Answered
                </span>
              </div>

              <div
                className="flex items-center"
                style={{
                  gap: "9px",
                  marginBottom:
                    "12px",
                }}
              >
                <div
                  className="rounded-sm border-2 border-blue-500 bg-white"
                  style={{
                    width: "16px",
                    height: "16px",
                  }}
                />

                <span
                  className="text-gray-600"
                  style={{
                    fontSize: "12px",
                  }}
                >
                  Marked for Review
                </span>
              </div>

              <div
                className="flex items-center"
                style={{
                  gap: "9px",
                }}
              >
                <div
                  className="rounded-sm border border-gray-300 bg-white"
                  style={{
                    width: "16px",
                    height: "16px",
                  }}
                />

                <span
                  className="text-gray-600"
                  style={{
                    fontSize: "12px",
                  }}
                >
                  Not Answered
                </span>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer
        className="bg-white border-t border-gray-300"
        style={{
          padding:
            "20px 34px",
        }}
      >
        <div
          className="mx-auto flex items-center justify-between"
          style={{
            maxWidth: "1400px",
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

      {/* =====================================================
          ABANDON CONFIRMATION MODAL
      ===================================================== */}

      {showAbandonConfirm && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
          style={{
            padding: "20px",
          }}
        >
          <div
            className="bg-white rounded-xl shadow-xl"
            style={{
              width: "100%",
              maxWidth: "460px",
              padding: "32px",
            }}
          >

            {/* ICON */}

            <div
              className="flex items-center justify-center rounded-full bg-red-100 text-red-600"
              style={{
                width: "52px",
                height: "52px",
                fontSize: "22px",
              }}
            >
              <LogOut
                style={{
                  width: "24px",
                  height: "24px",
                }}
              />
            </div>

            {/* TITLE */}

            <h2
              className="font-bold text-gray-900"
              style={{
                fontSize: "22px",
                marginTop: "20px",
              }}
            >
              Exit Assessment?
            </h2>

            {/* MESSAGE */}

            <p
              className="text-gray-600"
              style={{
                fontSize: "15px",
                lineHeight: "1.6",
                marginTop: "10px",
              }}
            >
              Are you sure you want to leave this
              assessment? Your current assessment
              will be marked as abandoned and you
              will return to the dashboard.
            </p>

            {/* BUTTONS */}

            <div
              className="flex justify-end"
              style={{
                gap: "12px",
                marginTop: "28px",
              }}
            >

              {/* CANCEL */}

              <button
                onClick={() =>
                  setShowAbandonConfirm(
                    false
                  )
                }
                disabled={isAbandoning}
                className="border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition"
                style={{
                  padding:
                    "11px 20px",
                }}
              >
                Continue Assessment
              </button>

              {/* ABANDON */}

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

export default AptitudeTest;