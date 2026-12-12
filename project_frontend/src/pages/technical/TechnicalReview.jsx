import {
  ArrowLeft,
  Award,
  CheckCircle,
  XCircle,
  Clock3,
} from "lucide-react";

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  getTechnicalAssessment,
} from "../../api/technicalApi";


function TechnicalReview() {
  const navigate = useNavigate();
  const { assessment_id } = useParams();


  // =========================================================
  // REVIEW
  // =========================================================

  const [review, setReview] = useState(null);


  // =========================================================
  // LOADING
  // =========================================================

  const [loading, setLoading] = useState(true);


  // =========================================================
  // ERROR
  // =========================================================

  const [error, setError] = useState("");


  // =========================================================
  // LOAD REVIEW
  // =========================================================

  useEffect(() => {

    const loadReview = async () => {

      try {

        setLoading(true);
        setError("");


        console.log(
          "Loading technical assessment review:",
          assessment_id
        );


        const response =
          await getTechnicalAssessment(
            assessment_id
          );


        console.log(
          "Technical assessment review loaded:",
          response
        );


        setReview(response);

      } catch (err) {

        console.error(
          "Failed to load technical assessment review:",
          err
        );


        console.error(
          "Backend response:",
          err?.response?.data
        );


        setError(
          err?.response?.data?.detail ||
          "Unable to load technical assessment review."
        );

      } finally {

        setLoading(false);

      }
    };


    if (assessment_id) {
      loadReview();
    }

  }, [assessment_id]);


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
  // QUESTION TYPE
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
        return questionType || "Question";

    }
  };


  // =========================================================
  // GET OPTION TEXT
  // =========================================================

  const getOptionText = (
    question,
    option
  ) => {

    switch (option) {

      case "A":
        return question.option_a;

      case "B":
        return question.option_b;

      case "C":
        return question.option_c;

      case "D":
        return question.option_d;

      default:
        return null;

    }
  };


  // =========================================================
  // CHECK ANSWER
  // =========================================================

  const isCorrect = (
    question
  ) => {

    return Number(
      question.obtained_marks || 0
    ) > 0;

  };


  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {

    return (
      <div className="min-h-screen bg-[#f8f9fb]">

        <main
          className="mx-auto"
          style={{
            maxWidth: "1400px",
            padding:
              "32px 34px 70px",
          }}
        >

          <div
            className="bg-white border border-gray-300 rounded-xl flex items-center justify-center"
            style={{
              minHeight: "400px",
            }}
          >

            <div className="text-center">

              <div
                className="border-4 border-gray-200 border-t-black rounded-full animate-spin mx-auto"
                style={{
                  width: "40px",
                  height: "40px",
                }}
              />

              <p
                className="text-gray-600"
                style={{
                  marginTop: "16px",
                  fontSize: "15px",
                }}
              >
                Loading assessment review...
              </p>

            </div>

          </div>

        </main>

      </div>
    );
  }


  // =========================================================
  // ERROR
  // =========================================================

  if (error || !review) {

    return (
      <div className="min-h-screen bg-[#f8f9fb]">

        <main
          className="mx-auto"
          style={{
            maxWidth: "1400px",
            padding:
              "32px 34px 70px",
          }}
        >

          <button
            onClick={() =>
              navigate(
                "/technical/history"
              )
            }
            className="flex items-center text-gray-600 hover:text-gray-900 transition"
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

            Back to Technical History

          </button>


          <div
            className="bg-white border border-gray-300 rounded-xl text-center"
            style={{
              padding:
                "44px 40px",
            }}
          >

            <p
              className="font-bold text-gray-950"
              style={{
                fontSize: "22px",
              }}
            >
              Unable to Load Review
            </p>

            <p
              className="text-gray-500"
              style={{
                marginTop: "10px",
                fontSize: "14px",
              }}
            >
              {error ||
                "The technical assessment review could not be loaded."}
            </p>


            <button
              onClick={() =>
                navigate(
                  "/technical/history"
                )
              }
              className="bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition"
              style={{
                marginTop: "24px",
                padding:
                  "12px 24px",
              }}
            >
              Back to Technical History
            </button>

          </div>

        </main>

      </div>
    );
  }


  // =========================================================
  // DATA
  // =========================================================

  const questions =
    review.questions || [];


  const score =
    Number(
      review.total_score || 0
    );


  const percentage =
    Number(
      review.percentage || 0
    );


  const technology =
    getTechnologyName(
      review.technology
    );


  // =========================================================
  // MAIN UI
  // =========================================================

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-[#111111]">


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


        {/* ===================================================
            BACK
        =================================================== */}

        <button
          onClick={() =>
            navigate(
              "/technical/history"
            )
          }
          className="flex items-center text-gray-600 hover:text-gray-900 transition"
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

          Back to Technical History

        </button>


        {/* ===================================================
            HEADER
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
            Technical Assessment Review
          </h1>


          <p
            className="text-gray-600"
            style={{
              marginTop: "8px",
              fontSize: "15px",
            }}
          >
            Review your technical assessment
            performance and answers.
          </p>

        </div>


        {/* ===================================================
            SUMMARY
        =================================================== */}

        <div
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4"
          style={{
            gap: "18px",
            marginBottom: "28px",
          }}
        >


          {/* TECHNOLOGY */}

          <div
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              padding:
                "22px 24px",
            }}
          >

            <p
              className="uppercase text-gray-500"
              style={{
                fontSize: "12px",
                letterSpacing:
                  "0.07em",
              }}
            >
              Technology
            </p>


            <p
              className="font-bold text-gray-950"
              style={{
                fontSize: "21px",
                marginTop: "7px",
              }}
            >
              {technology}
            </p>

          </div>


          {/* STATUS */}

          <div
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              padding:
                "22px 24px",
            }}
          >

            <p
              className="uppercase text-gray-500"
              style={{
                fontSize: "12px",
                letterSpacing:
                  "0.07em",
              }}
            >
              Status
            </p>


            <p
              className="font-bold text-gray-950"
              style={{
                fontSize: "21px",
                marginTop: "7px",
              }}
            >
              {review.status}
            </p>

          </div>


          {/* SCORE */}

          <div
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              padding:
                "22px 24px",
            }}
          >

            <div
              className="flex items-center"
              style={{
                gap: "7px",
              }}
            >

              <Award
                className="text-gray-500"
                style={{
                  width: "18px",
                  height: "18px",
                }}
              />

              <p
                className="uppercase text-gray-500"
                style={{
                  fontSize: "12px",
                  letterSpacing:
                    "0.07em",
                }}
              >
                Score
              </p>

            </div>


            <p
              className="font-bold text-gray-950"
              style={{
                fontSize: "21px",
                marginTop: "7px",
              }}
            >
              {score}
            </p>

          </div>


          {/* PERCENTAGE */}

          <div
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              padding:
                "22px 24px",
            }}
          >

            <p
              className="uppercase text-gray-500"
              style={{
                fontSize: "12px",
                letterSpacing:
                  "0.07em",
              }}
            >
              Percentage
            </p>


            <p
              className="font-bold text-gray-950"
              style={{
                fontSize: "21px",
                marginTop: "7px",
              }}
            >
              {percentage.toFixed(2)}%
            </p>

          </div>

        </div>


        {/* ===================================================
            DETAILS
        =================================================== */}

        <div
          className="bg-white border border-gray-300 rounded-xl"
          style={{
            padding:
              "22px 24px",
            marginBottom:
              "30px",
          }}
        >

          <div className="flex items-center justify-between">

            <div>

              <p
                className="font-semibold text-gray-900"
                style={{
                  fontSize: "16px",
                }}
              >
                Assessment Details
              </p>


              <p
                className="text-gray-500"
                style={{
                  fontSize: "13px",
                  marginTop: "5px",
                }}
              >
                Assessment #
                {review.assessment_id}
              </p>

            </div>


            <div
              className="flex items-center text-gray-500"
              style={{
                gap: "7px",
                fontSize: "13px",
              }}
            >

              <Clock3
                style={{
                  width: "17px",
                  height: "17px",
                }}
              />

              {review.duration} minutes

            </div>

          </div>

        </div>


        {/* ===================================================
            QUESTION HEADER
        =================================================== */}

        <div
          style={{
            marginBottom: "18px",
          }}
        >

          <h2
            className="font-bold text-gray-950"
            style={{
              fontSize: "24px",
            }}
          >
            Question Review
          </h2>


          <p
            className="text-gray-600"
            style={{
              marginTop: "6px",
              fontSize: "14px",
            }}
          >
            Review each question and your submitted
            answer.
          </p>

        </div>


        {/* ===================================================
            QUESTIONS
        =================================================== */}

        <div
          className="flex flex-col"
          style={{
            gap: "24px",
          }}
        >

          {questions.map(
            (
              question,
              index
            ) => {

              const correct =
                isCorrect(question);


              const selectedAnswers =
                question.selected_answer
                  ? question.selected_answer
                      .toUpperCase()
                      .split(",")
                      .map(
                        (answer) =>
                          answer.trim()
                      )
                  : [];


              return (
                <div
                  key={`${question.id}-${index}`}
                  className="bg-white border border-gray-300 rounded-xl"
                  style={{
                    padding:
                      "44px 40px",
                  }}
                >


                  {/* =========================================
                      QUESTION HEADER
                  ========================================= */}

                  <div
                    className="flex items-start justify-between"
                    style={{
                      gap: "24px",
                      marginBottom:
                        "18px",
                    }}
                  >

                    <div>

                      <div
                        className="flex items-center"
                        style={{
                          gap: "10px",
                          marginBottom:
                            "14px",
                        }}
                      >

                        <span
                          className="uppercase font-semibold text-gray-500"
                          style={{
                            fontSize: "13px",
                            letterSpacing:
                              "0.06em",
                          }}
                        >
                          Question{" "}
                          {index + 1}
                        </span>


                        <span
                          className="rounded-full bg-gray-100 text-gray-600 font-medium"
                          style={{
                            padding:
                              "5px 10px",
                            fontSize:
                              "11px",
                          }}
                        >
                          {getQuestionTypeName(
                            question.question_type
                          )}
                        </span>

                      </div>


                      <h3
                        className="font-bold text-gray-950"
                        style={{
                          fontSize: "22px",
                          lineHeight:
                            "1.45",
                        }}
                      >
                        {question.question}
                      </h3>

                    </div>


                    {/* RESULT */}

                    <div
                      className="flex items-center shrink-0"
                      style={{
                        gap: "7px",
                      }}
                    >

                      {correct ? (
                        <>
                          <CheckCircle
                            className="text-green-600"
                            style={{
                              width:
                                "21px",
                              height:
                                "21px",
                            }}
                          />

                          <span
                            className="font-semibold text-green-600"
                            style={{
                              fontSize:
                                "14px",
                            }}
                          >
                            Correct
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle
                            className="text-red-600"
                            style={{
                              width:
                                "21px",
                              height:
                                "21px",
                            }}
                          />

                          <span
                            className="font-semibold text-red-600"
                            style={{
                              fontSize:
                                "14px",
                            }}
                          >
                            Incorrect
                          </span>
                        </>
                      )}

                    </div>

                  </div>


                  {/* =========================================
                      OPTIONS
                  ========================================= */}

                  <div
                    className="flex flex-col"
                    style={{
                      gap: "10px",
                    }}
                  >

                    {[
                      "A",
                      "B",
                      "C",
                      "D",
                    ].map(
                      (option) => {

                        const optionText =
                          getOptionText(
                            question,
                            option
                          );


                        if (!optionText) {
                          return null;
                        }


                        const selected =
                          selectedAnswers.includes(
                            option
                          );


                        return (
                          <div
                            key={option}
                            className="flex items-center border rounded-lg"
                            style={{
                              gap: "14px",
                              padding:
                                "13px 16px",

                              borderColor:
                                selected
                                  ? "#111111"
                                  : "#d1d5db",

                              backgroundColor:
                                selected
                                  ? "#f3f4f6"
                                  : "#ffffff",
                            }}
                          >

                            {/* LETTER */}

                            <div
                              className="rounded-full flex items-center justify-center shrink-0 font-semibold"
                              style={{
                                width:
                                  "32px",
                                height:
                                  "32px",

                                backgroundColor:
                                  selected
                                    ? "#111111"
                                    : "#f3f4f6",

                                color:
                                  selected
                                    ? "#ffffff"
                                    : "#4b5563",

                                fontSize:
                                  "13px",
                              }}
                            >
                              {option}
                            </div>


                            {/* TEXT */}

                            <div
                              className="flex-1"
                              style={{
                                fontSize:
                                  "14px",
                                lineHeight:
                                  "1.5",
                              }}
                            >

                              <span className="text-gray-800">
                                {optionText}
                              </span>


                              {selected && (
                                <div
                                  className="font-semibold text-gray-500"
                                  style={{
                                    fontSize:
                                      "12px",
                                    marginTop:
                                      "3px",
                                  }}
                                >
                                  Your answer
                                </div>
                              )}

                            </div>

                          </div>
                        );
                      }
                    )}

                  </div>


                  {/* =========================================
                      QUESTION FOOTER
                  ========================================= */}

                  <div
                    className="grid grid-cols-1 md:grid-cols-2 border-t border-gray-200"
                    style={{
                      gap: "24px",
                      marginTop:
                        "20px",
                      paddingTop:
                        "18px",
                    }}
                  >

                    <div>

                      <p
                        className="text-gray-500"
                        style={{
                          fontSize:
                            "12px",
                        }}
                      >
                        Selected Answer
                      </p>


                      <p
                        className="font-semibold text-gray-900"
                        style={{
                          fontSize:
                            "14px",
                          marginTop:
                            "5px",
                        }}
                      >
                        {question.selected_answer ||
                          "Not Answered"}
                      </p>

                    </div>


                    <div>

                      <p
                        className="text-gray-500"
                        style={{
                          fontSize:
                            "12px",
                        }}
                      >
                        Marks Obtained
                      </p>


                      <p
                        className="font-semibold text-gray-900"
                        style={{
                          fontSize:
                            "14px",
                          marginTop:
                            "5px",
                        }}
                      >
                        {question.obtained_marks ??
                          0}
                      </p>

                    </div>

                  </div>

                </div>
              );
            }
          )}

        </div>


        {/* ===================================================
            NO QUESTIONS
        =================================================== */}

        {questions.length === 0 && (

          <div
            className="bg-white border border-gray-300 rounded-xl text-center"
            style={{
              padding:
                "44px 40px",
            }}
          >

            <p
              className="text-gray-500"
              style={{
                fontSize: "14px",
              }}
            >
              No questions are available
              for this assessment.
            </p>

          </div>

        )}


        {/* ===================================================
            BOTTOM BUTTON
        =================================================== */}

        <div
          className="flex justify-center"
          style={{
            marginTop: "30px",
          }}
        >

          <button
            onClick={() =>
              navigate(
                "/technical/history"
              )
            }
            className="bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition"
            style={{
              padding:
                "12px 26px",
            }}
          >
            Back to Technical History
          </button>

        </div>

      </main>

    </div>
  );
}


export default TechnicalReview;