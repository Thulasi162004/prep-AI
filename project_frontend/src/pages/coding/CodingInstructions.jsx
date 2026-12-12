import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Code2,
  FileCode2,
  ShieldCheck,
} from "lucide-react";

import { startCodingAssessment } from "../../api/codingApi";

function CodingInstructions() {
  const navigate = useNavigate();

  // =========================================================
  // LANGUAGE
  // =========================================================

  const [language, setLanguage] = useState("");

  // =========================================================
  // START CODING ASSESSMENT
  // =========================================================

  const handleStart = async () => {
    if (!language) {
      return;
    }

    try {
      const data = await startCodingAssessment(language);

      navigate(`/coding/test/${data.assessment_id}`);
    } catch (error) {
      console.error(
        "Failed to start coding assessment:",
        error
      );
    }
  };

  // =========================================================
  // BACK
  // =========================================================

  const handleBack = () => {
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-[#111111]">

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main
        className="mx-auto"
        style={{
          maxWidth: "1400px",
          padding: "32px 34px 70px",
        }}
      >

        {/* ===================================================
            BACK
        =================================================== */}

        <button
          onClick={handleBack}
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

          Back to Dashboard
        </button>


        {/* ===================================================
            HEADER
        =================================================== */}

        <div
          style={{
            marginBottom: "30px",
          }}
        >
          <div
            className="flex items-center"
            style={{
              gap: "12px",
              marginBottom: "12px",
            }}
          >

            <div
              className="bg-blue-100 rounded-xl flex items-center justify-center"
              style={{
                width: "52px",
                height: "52px",
              }}
            >
              <Code2
                className="text-blue-700"
                style={{
                  width: "27px",
                  height: "27px",
                }}
              />
            </div>


            <div>

              <h1
                className="font-bold text-gray-950"
                style={{
                  fontSize: "32px",
                  lineHeight: "1.2",
                }}
              >
                Coding Assessment
              </h1>


              <p
                className="text-gray-600"
                style={{
                  fontSize: "15px",
                  marginTop: "5px",
                }}
              >
                Read the instructions carefully before
                starting your coding assessment.
              </p>

            </div>

          </div>
        </div>


        {/* ===================================================
            INSTRUCTIONS CARD
        =================================================== */}

        <div
          className="bg-white border border-gray-300 rounded-xl"
          style={{
            padding: "40px",
          }}
        >

          {/* =================================================
              ASSESSMENT OVERVIEW
          ================================================= */}

          <div
            style={{
              marginBottom: "34px",
            }}
          >

            <h2
              className="font-bold text-gray-950"
              style={{
                fontSize: "22px",
              }}
            >
              Before You Begin
            </h2>


            <p
              className="text-gray-600"
              style={{
                fontSize: "14px",
                lineHeight: "1.6",
                marginTop: "7px",
                maxWidth: "850px",
              }}
            >
              This assessment evaluates your programming
              and problem-solving skills. Make sure you
              understand the instructions below before
              starting.
            </p>

          </div>


          {/* =================================================
              INSTRUCTION GRID
          ================================================= */}

          <div
            className="grid grid-cols-1 md:grid-cols-2"
            style={{
              gap: "18px",
            }}
          >

            {/* =================================================
                DURATION
            ================================================= */}

            <div
              className="border border-gray-200 rounded-xl"
              style={{
                padding: "22px 24px",
              }}
            >

              <div
                className="flex items-center"
                style={{
                  gap: "10px",
                }}
              >

                <Clock3
                  className="text-gray-600"
                  style={{
                    width: "21px",
                    height: "21px",
                  }}
                />

                <h3
                  className="font-semibold text-gray-950"
                  style={{
                    fontSize: "16px",
                  }}
                >
                  Time Limit
                </h3>

              </div>


              <p
                className="text-gray-600"
                style={{
                  fontSize: "14px",
                  lineHeight: "1.5",
                  marginTop: "10px",
                }}
              >
                Complete the coding assessment within
                the allotted time.
              </p>

            </div>


            {/* =================================================
                CODE EDITOR
            ================================================= */}

            <div
              className="border border-gray-200 rounded-xl"
              style={{
                padding: "22px 24px",
              }}
            >

              <div
                className="flex items-center"
                style={{
                  gap: "10px",
                }}
              >

                <FileCode2
                  className="text-gray-600"
                  style={{
                    width: "21px",
                    height: "21px",
                  }}
                />

                <h3
                  className="font-semibold text-gray-950"
                  style={{
                    fontSize: "16px",
                  }}
                >
                  Coding Environment
                </h3>

              </div>


              <p
                className="text-gray-600"
                style={{
                  fontSize: "14px",
                  lineHeight: "1.5",
                  marginTop: "10px",
                }}
              >
                Write your solution directly in the
                provided coding editor.
              </p>

            </div>


            {/* =================================================
                PROBLEM SOLVING
            ================================================= */}

            <div
              className="border border-gray-200 rounded-xl"
              style={{
                padding: "22px 24px",
              }}
            >

              <div
                className="flex items-center"
                style={{
                  gap: "10px",
                }}
              >

                <CheckCircle2
                  className="text-gray-600"
                  style={{
                    width: "21px",
                    height: "21px",
                  }}
                />

                <h3
                  className="font-semibold text-gray-950"
                  style={{
                    fontSize: "16px",
                  }}
                >
                  Solve the Problems
                </h3>

              </div>


              <p
                className="text-gray-600"
                style={{
                  fontSize: "14px",
                  lineHeight: "1.5",
                  marginTop: "10px",
                }}
              >
                Read each problem carefully and implement
                an efficient solution.
              </p>

            </div>


            {/* =================================================
                SECURITY
            ================================================= */}

            <div
              className="border border-gray-200 rounded-xl"
              style={{
                padding: "22px 24px",
              }}
            >

              <div
                className="flex items-center"
                style={{
                  gap: "10px",
                }}
              >

                <ShieldCheck
                  className="text-gray-600"
                  style={{
                    width: "21px",
                    height: "21px",
                  }}
                />

                <h3
                  className="font-semibold text-gray-950"
                  style={{
                    fontSize: "16px",
                  }}
                >
                  Assessment Rules
                </h3>

              </div>


              <p
                className="text-gray-600"
                style={{
                  fontSize: "14px",
                  lineHeight: "1.5",
                  marginTop: "10px",
                }}
              >
                Do not leave the assessment unnecessarily.
                Your progress should be completed within
                the assessment session.
              </p>

            </div>

          </div>


          {/* =================================================
              IMPORTANT NOTES
          ================================================= */}

          <div
            className="border border-gray-200 rounded-xl"
            style={{
              marginTop: "26px",
              padding: "24px",
            }}
          >

            <h3
              className="font-semibold text-gray-950"
              style={{
                fontSize: "16px",
                marginBottom: "14px",
              }}
            >
              Important Instructions
            </h3>


            <div
              className="flex flex-col text-gray-600"
              style={{
                gap: "10px",
                fontSize: "14px",
                lineHeight: "1.5",
              }}
            >

              <div className="flex items-start">

                <span
                  className="font-bold text-gray-900"
                  style={{
                    marginRight: "9px",
                  }}
                >
                  •
                </span>

                <span>
                  Read the complete problem statement before
                  writing your solution.
                </span>

              </div>


              <div className="flex items-start">

                <span
                  className="font-bold text-gray-900"
                  style={{
                    marginRight: "9px",
                  }}
                >
                  •
                </span>

                <span>
                  Use the programming language selected for
                  the coding problem.
                </span>

              </div>


              <div className="flex items-start">

                <span
                  className="font-bold text-gray-900"
                  style={{
                    marginRight: "9px",
                  }}
                >
                  •
                </span>

                <span>
                  You can run your code against the available
                  test cases before submitting.
                </span>

              </div>


              <div className="flex items-start">

                <span
                  className="font-bold text-gray-900"
                  style={{
                    marginRight: "9px",
                  }}
                >
                  •
                </span>

                <span>
                  Make sure your final solution is submitted
                  before the timer expires.
                </span>

              </div>

            </div>

          </div>


          {/* =================================================
              LANGUAGE SELECTION
          ================================================= */}

          <div
            className="border border-gray-200 rounded-xl"
            style={{
              marginTop: "26px",
              padding: "24px",
            }}
          >

            <label
              htmlFor="coding-language"
              className="font-semibold text-gray-950 block"
              style={{
                fontSize: "16px",
                marginBottom: "10px",
              }}
            >
              Select Programming Language
            </label>


            <p
              className="text-gray-600"
              style={{
                fontSize: "14px",
                lineHeight: "1.5",
                marginBottom: "14px",
              }}
            >
              Select the language you want to use for this
              coding assessment.
            </p>


            <select
              id="coding-language"
              value={language}
              onChange={(event) =>
                setLanguage(event.target.value)
              }
              className="w-full md:w-[420px] border border-gray-300 rounded-lg bg-white text-gray-900 outline-none focus:border-gray-500 transition"
              style={{
                padding: "13px 14px",
                fontSize: "14px",
              }}
            >

              <option value="">
                Select a language
              </option>

              <option value="JAVA">
                Java
              </option>

              <option value="C">
                C
              </option>

              <option value="CPP">
                C++
              </option>

              <option value="PYTHON">
                Python
              </option>

            </select>

          </div>


          {/* =================================================
              BOTTOM ACTIONS
          ================================================= */}

          <div
            className="flex justify-end items-center"
            style={{
              gap: "14px",
              marginTop: "32px",
            }}
          >

            <button
              onClick={handleBack}
              className="border border-gray-400 bg-white text-gray-800 rounded-lg font-semibold hover:bg-gray-50 transition"
              style={{
                padding: "13px 24px",
              }}
            >
              Back
            </button>


            <button
              onClick={handleStart}
              disabled={!language}
              className={`text-white rounded-lg font-semibold transition flex items-center ${
                language
                  ? "bg-black hover:bg-gray-800"
                  : "bg-gray-400 cursor-not-allowed"
              }`}
              style={{
                gap: "10px",
                padding: "13px 26px",
              }}
            >

              Start Coding Assessment

              <ArrowRight
                style={{
                  width: "18px",
                  height: "18px",
                }}
              />

            </button>

          </div>

        </div>

      </main>

    </div>
  );
}


export default CodingInstructions;