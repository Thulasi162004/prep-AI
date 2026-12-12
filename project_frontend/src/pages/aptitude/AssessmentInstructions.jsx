import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Camera,
  CheckCircle,
  Clock3,
  FileText,
  Languages,
  MonitorOff,
  NotebookPen,
  ShieldAlert,
  UserRoundX,
  ListChecks,
  Brain,
} from "lucide-react";

import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { startAptitudeAssessment } from "../../api/aptitudeApi";
import { startTechnicalAssessment } from "../../api/technicalApi";

function AssessmentInstructions({ assessmentType = "aptitude" }) {
  const navigate = useNavigate();

  const isTechnical = assessmentType === "technical";

  const [selectedTechnology, setSelectedTechnology] =
    useState("");

  const [isStarting, setIsStarting] = useState(false);

  const [error, setError] = useState("");

  // ================= ASSESSMENT CONTENT =================

  const assessmentTitle = isTechnical
    ? "Technical Assessment"
    : "Assessment Instructions";

  const assessmentDescription = isTechnical
    ? "Please review the following requirements and rules carefully before starting your technical assessment. This session will be monitored for integrity."
    : "Please review the following requirements and rules carefully before starting. This session will be monitored for integrity.";

  const questionCount = isTechnical
    ? "Technical Questions"
    : "15 Questions";

  // ================= START ASSESSMENT =================

  const handleStartAssessment = async () => {
    try {
      setIsStarting(true);
      setError("");

      // =====================================================
      // APTITUDE
      // =====================================================

      if (!isTechnical) {
        const assessmentData =
          await startAptitudeAssessment();

        console.log(
          "Aptitude assessment started:",
          assessmentData
        );

        sessionStorage.setItem(
          "aptitude_assessment",
          JSON.stringify(assessmentData)
        );

        navigate("/aptitude/test");

        return;
      }

      // =====================================================
      // TECHNICAL VALIDATION
      // =====================================================

      if (!selectedTechnology) {
        setError(
          "Please select a technology before starting the assessment."
        );

        setIsStarting(false);

        return;
      }

      // =====================================================
      // START TECHNICAL ASSESSMENT
      // =====================================================

      const assessmentData =
        await startTechnicalAssessment(
          selectedTechnology
        );

      console.log(
        "Technical assessment started:",
        assessmentData
      );

      // Store complete Technical assessment session

      sessionStorage.setItem(
        "technical_assessment",
        JSON.stringify(assessmentData)
      );

      // Move to Technical assessment

      navigate("/technical/test");

    } catch (error) {
      console.error(
        `Failed to start ${
          isTechnical
            ? "technical"
            : "aptitude"
        } assessment:`,
        error
      );

      setError(
        `Unable to start the ${
          isTechnical
            ? "technical"
            : "aptitude"
        } assessment. Please try again.`
      );

      setIsStarting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-[#111111]">

      {/* ================= HEADER ================= */}

      <header
        className="bg-white border-b border-gray-200 flex items-center justify-between"
        style={{
          height: "64px",
          padding: "0 34px",
        }}
      >
        {/* Assessment Track */}

        <div
          className="text-sm text-gray-600"
          style={{
            fontSize: "14px",
          }}
        >
          Assessing:{" "}
          <span className="font-medium text-gray-800">
            Full-Stack Engineer Track
          </span>
        </div>

        {/* Support */}

        <div
          className="flex items-center text-sm text-gray-600"
          style={{
            gap: "10px",
          }}
        >
          <span
            className="flex items-center justify-center rounded-full border border-gray-400"
            style={{
              width: "24px",
              height: "24px",
              fontSize: "12px",
              fontWeight: "600",
            }}
          >
            ?
          </span>

          <span>Support</span>
        </div>
      </header>

      {/* ================= MAIN CONTENT ================= */}

      <main
        className="mx-auto"
        style={{
          maxWidth: "1400px",
          padding: "48px 34px 40px",
        }}
      >

        {/* ================= TITLE ================= */}

        <div
          style={{
            marginBottom: "42px",
          }}
        >
          <h1
            className="font-serif font-bold tracking-tight text-gray-950"
            style={{
              fontSize: "46px",
              lineHeight: "1.1",
            }}
          >
            {assessmentTitle}
          </h1>

          <p
            className="text-gray-600"
            style={{
              marginTop: "18px",
              fontSize: "17px",
              lineHeight: "1.6",
              maxWidth: "850px",
            }}
          >
            {assessmentDescription}
          </p>
        </div>

        {/* ================= TECHNICAL TECHNOLOGY ================= */}

        {isTechnical && (
          <section
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              padding: "26px 32px",
              marginBottom: "24px",
            }}
          >
            <div
              className="flex items-center"
              style={{
                gap: "12px",
                marginBottom: "14px",
              }}
            >
              <Brain
                className="text-blue-600"
                style={{
                  width: "24px",
                  height: "24px",
                }}
              />

              <h2
                className="font-serif font-bold text-gray-950"
                style={{
                  fontSize: "24px",
                }}
              >
                Select Technology
              </h2>
            </div>

            <p
              className="text-gray-600"
              style={{
                fontSize: "14px",
                lineHeight: "1.5",
                marginBottom: "16px",
              }}
            >
              Choose the technology you want to be assessed
              on before starting the technical assessment.
            </p>

            <select
              value={selectedTechnology}
              onChange={(event) =>
                setSelectedTechnology(
                  event.target.value
                )
              }
              disabled={isStarting}
              className="w-full border border-gray-300 rounded-lg bg-white text-gray-900 outline-none focus:ring-2 focus:ring-blue-500"
              style={{
                height: "48px",
                padding: "0 14px",
                fontSize: "14px",
              }}
            >
              <option value="">
                Select a technology
              </option>

              <option value="JAVA">
                Java
              </option>

              <option value="PYTHON">
                Python
              </option>

              <option value="SQL">
                SQL
              </option>

              <option value="LINUX">
                Linux
              </option>

              <option value="FULL_STACK">
                Full Stack
              </option>
            </select>
          </section>
        )}

        {/* ================= MAIN GRID ================= */}

        <div
          className="grid grid-cols-1 lg:grid-cols-[300px_1fr]"
          style={{
            gap: "24px",
          }}
        >

          {/* ================= LEFT COLUMN ================= */}

          <div
            className="flex flex-col"
            style={{
              gap: "24px",
            }}
          >

            {/* ================= ASSESSMENT SUMMARY ================= */}

            <div
              className="bg-white border border-gray-300 rounded-xl"
              style={{
                padding: "30px 32px",
              }}
            >

              {/* Duration */}

              <div
                className="flex items-start"
                style={{
                  gap: "16px",
                  marginBottom: "28px",
                }}
              >
                <div
                  className="flex items-center justify-center rounded-xl shrink-0"
                  style={{
                    width: "48px",
                    height: "48px",
                    backgroundColor: "#111827",
                  }}
                >
                  <Clock3
                    className="text-white"
                    style={{
                      width: "23px",
                      height: "23px",
                    }}
                  />
                </div>

                <div>
                  <p
                    className="font-semibold text-gray-600"
                    style={{
                      fontSize: "13px",
                    }}
                  >
                    Duration
                  </p>

                  <p
                    className="font-bold text-gray-950"
                    style={{
                      marginTop: "4px",
                      fontSize: "21px",
                    }}
                  >
                    30 Minutes
                  </p>
                </div>
              </div>

              {/* Questions */}

              <div
                className="flex items-start"
                style={{
                  gap: "16px",
                  marginBottom: "28px",
                }}
              >
                <div
                  className="flex items-center justify-center rounded-xl shrink-0"
                  style={{
                    width: "48px",
                    height: "48px",
                    backgroundColor: "#cfe0fb",
                  }}
                >
                  {isTechnical ? (
                    <ListChecks
                      className="text-blue-700"
                      style={{
                        width: "23px",
                        height: "23px",
                      }}
                    />
                  ) : (
                    <FileText
                      className="text-blue-700"
                      style={{
                        width: "23px",
                        height: "23px",
                      }}
                    />
                  )}
                </div>

                <div>
                  <p
                    className="font-semibold text-gray-600"
                    style={{
                      fontSize: "13px",
                    }}
                  >
                    Questions
                  </p>

                  <p
                    className="font-bold text-gray-950"
                    style={{
                      marginTop: "4px",
                      fontSize: "21px",
                    }}
                  >
                    {questionCount}
                  </p>
                </div>
              </div>

              {/* Proctoring */}

              <div
                className="flex items-start"
                style={{
                  gap: "16px",
                }}
              >
                <div
                  className="flex items-center justify-center rounded-xl shrink-0"
                  style={{
                    width: "48px",
                    height: "48px",
                    backgroundColor: "#cfe0fb",
                  }}
                >
                  <Camera
                    className="text-blue-700"
                    style={{
                      width: "23px",
                      height: "23px",
                    }}
                  />
                </div>

                <div>
                  <p
                    className="font-semibold text-gray-600"
                    style={{
                      fontSize: "13px",
                    }}
                  >
                    Proctoring
                  </p>

                  <p
                    className="font-bold text-gray-950"
                    style={{
                      marginTop: "4px",
                      fontSize: "21px",
                      lineHeight: "1.25",
                    }}
                  >
                    Camera Required
                  </p>
                </div>
              </div>

            </div>

            {/* ================= ENVIRONMENT IMAGE ================= */}

            <div
              className="relative overflow-hidden rounded-xl bg-gray-300"
              style={{
                height: "420px",
              }}
            >
              <img
                src="/assessment-environment.png"
                alt="Assessment environment"
                className="absolute inset-0 w-full h-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

              <div
                className="absolute bottom-0 left-0 right-0 text-white"
                style={{
                  padding: "24px",
                }}
              >
                <p
                  className="font-semibold"
                  style={{
                    fontSize: "14px",
                    marginBottom: "6px",
                  }}
                >
                  Prepare your environment
                </p>

                <p
                  style={{
                    fontSize: "14px",
                    lineHeight: "1.5",
                  }}
                >
                  Ensure a quiet, well-lit space for
                  the next 30 minutes.
                </p>
              </div>
            </div>

          </div>

          {/* ================= RIGHT COLUMN ================= */}

          <div
            className="flex flex-col"
            style={{
              gap: "24px",
            }}
          >

            {/* ================= RULES & INTEGRITY ================= */}

            <section
              className="bg-white border border-gray-300 rounded-xl"
              style={{
                padding: "30px 32px",
              }}
            >

              <div
                className="flex items-center"
                style={{
                  gap: "12px",
                  marginBottom: "22px",
                }}
              >
                <ShieldAlert
                  className="text-red-600"
                  style={{
                    width: "24px",
                    height: "24px",
                  }}
                />

                <h2
                  className="font-serif font-bold text-gray-950"
                  style={{
                    fontSize: "24px",
                  }}
                >
                  Rules & Integrity
                </h2>
              </div>

              <div
                className="flex flex-col"
                style={{
                  gap: "14px",
                }}
              >

                {/* No Tab Switching */}

                <div
                  className="bg-gray-100 rounded-xl flex items-start"
                  style={{
                    padding: "18px",
                    gap: "16px",
                  }}
                >
                  <MonitorOff
                    className="text-gray-900 shrink-0"
                    style={{
                      width: "22px",
                      height: "22px",
                      marginTop: "2px",
                    }}
                  />

                  <div>
                    <h3
                      className="font-semibold text-gray-900"
                      style={{
                        fontSize: "14px",
                      }}
                    >
                      No Tab Switching
                    </h3>

                    <p
                      className="text-gray-600"
                      style={{
                        marginTop: "4px",
                        fontSize: "14px",
                        lineHeight: "1.5",
                      }}
                    >
                      Navigating away from the browser
                      window or switching tabs will be
                      flagged and may terminate the session.
                    </p>
                  </div>
                </div>

                {/* Live Camera Monitoring */}

                <div
                  className="bg-gray-100 rounded-xl flex items-start"
                  style={{
                    padding: "18px",
                    gap: "16px",
                  }}
                >
                  <Camera
                    className="text-gray-900 shrink-0"
                    style={{
                      width: "22px",
                      height: "22px",
                      marginTop: "2px",
                    }}
                  />

                  <div>
                    <h3
                      className="font-semibold text-gray-900"
                      style={{
                        fontSize: "14px",
                      }}
                    >
                      Live Camera Monitoring
                    </h3>

                    <p
                      className="text-gray-600"
                      style={{
                        marginTop: "4px",
                        fontSize: "14px",
                        lineHeight: "1.5",
                      }}
                    >
                      Your webcam must remain active
                      throughout the test. AI-assisted
                      proctoring will detect non-permitted
                      behavior.
                    </p>
                  </div>
                </div>

                {/* Single Person Presence */}

                <div
                  className="bg-gray-100 rounded-xl flex items-start"
                  style={{
                    padding: "18px",
                    gap: "16px",
                  }}
                >
                  <UserRoundX
                    className="text-gray-900 shrink-0"
                    style={{
                      width: "22px",
                      height: "22px",
                      marginTop: "2px",
                    }}
                  />

                  <div>
                    <h3
                      className="font-semibold text-gray-900"
                      style={{
                        fontSize: "14px",
                      }}
                    >
                      Single Person Presence
                    </h3>

                    <p
                      className="text-gray-600"
                      style={{
                        marginTop: "4px",
                        fontSize: "14px",
                        lineHeight: "1.5",
                      }}
                    >
                      Ensure no other persons are visible
                      or audible in your surroundings during
                      the assessment.
                    </p>
                  </div>
                </div>

              </div>
            </section>

            {/* ================= FEATURES ================= */}

            <section
              className="bg-white border border-gray-300 rounded-xl"
              style={{
                padding: "30px 32px",
              }}
            >

              <div
                className="flex items-center"
                style={{
                  gap: "12px",
                  marginBottom: "22px",
                }}
              >
                <CheckCircle
                  className="text-blue-600"
                  style={{
                    width: "24px",
                    height: "24px",
                  }}
                />

                <h2
                  className="font-serif font-bold text-gray-950"
                  style={{
                    fontSize: "24px",
                  }}
                >
                  {isTechnical
                    ? "Technical Assessment Features"
                    : "Allowed Actions"}
                </h2>
              </div>

              {isTechnical ? (
                <div
                  className="grid grid-cols-1 md:grid-cols-2"
                  style={{
                    gap: "14px",
                  }}
                >

                  {/* MCQ */}

                  <div
                    className="border border-gray-300 rounded-lg flex items-center"
                    style={{
                      padding: "14px",
                      gap: "12px",
                    }}
                  >
                    <CheckCircle
                      className="text-gray-600"
                      style={{
                        width: "20px",
                        height: "20px",
                      }}
                    />

                    <span
                      className="text-gray-600"
                      style={{
                        fontSize: "14px",
                      }}
                    >
                      MCQ Questions
                    </span>
                  </div>

                  {/* Multi Select */}

                  <div
                    className="border border-gray-300 rounded-lg flex items-center"
                    style={{
                      padding: "14px",
                      gap: "12px",
                    }}
                  >
                    <ListChecks
                      className="text-gray-600"
                      style={{
                        width: "20px",
                        height: "20px",
                      }}
                    />

                    <span
                      className="text-gray-600"
                      style={{
                        fontSize: "14px",
                      }}
                    >
                      Multi-select Questions
                    </span>
                  </div>

                  {/* Scenario */}

                  <div
                    className="border border-gray-300 rounded-lg flex items-center"
                    style={{
                      padding: "14px",
                      gap: "12px",
                    }}
                  >
                    <Brain
                      className="text-gray-600"
                      style={{
                        width: "20px",
                        height: "20px",
                      }}
                    />

                    <span
                      className="text-gray-600"
                      style={{
                        fontSize: "14px",
                      }}
                    >
                      Scenario-based Questions
                    </span>
                  </div>

                  {/* Review */}

                  <div
                    className="border border-gray-300 rounded-lg flex items-center"
                    style={{
                      padding: "14px",
                      gap: "12px",
                    }}
                  >
                    <ArrowRight
                      className="text-gray-600"
                      style={{
                        width: "20px",
                        height: "20px",
                      }}
                    />

                    <span
                      className="text-gray-600"
                      style={{
                        fontSize: "14px",
                      }}
                    >
                      Review Questions
                    </span>
                  </div>

                </div>
              ) : (
                <div
                  className="grid grid-cols-1 md:grid-cols-2"
                  style={{
                    gap: "14px",
                  }}
                >

                  {/* Calculator */}

                  <div
                    className="border border-gray-300 rounded-lg flex items-center"
                    style={{
                      padding: "14px",
                      gap: "12px",
                    }}
                  >
                    <Calculator
                      className="text-gray-600"
                      style={{
                        width: "20px",
                        height: "20px",
                      }}
                    />

                    <span
                      className="text-gray-600"
                      style={{
                        fontSize: "14px",
                      }}
                    >
                      In-built Calculator
                    </span>
                  </div>

                  {/* Scratchpad */}

                  <div
                    className="border border-gray-300 rounded-lg flex items-center"
                    style={{
                      padding: "14px",
                      gap: "12px",
                    }}
                  >
                    <NotebookPen
                      className="text-gray-600"
                      style={{
                        width: "20px",
                        height: "20px",
                      }}
                    />

                    <span
                      className="text-gray-600"
                      style={{
                        fontSize: "14px",
                      }}
                    >
                      Digital Scratchpad
                    </span>
                  </div>

                  {/* Skip */}

                  <div
                    className="border border-gray-300 rounded-lg flex items-center"
                    style={{
                      padding: "14px",
                      gap: "12px",
                    }}
                  >
                    <ArrowRight
                      className="text-gray-600"
                      style={{
                        width: "20px",
                        height: "20px",
                      }}
                    />

                    <span
                      className="text-gray-600"
                      style={{
                        fontSize: "14px",
                      }}
                    >
                      Skip & Return Later
                    </span>
                  </div>

                  {/* Glossary */}

                  <div
                    className="border border-gray-300 rounded-lg flex items-center"
                    style={{
                      padding: "14px",
                      gap: "12px",
                    }}
                  >
                    <Languages
                      className="text-gray-600"
                      style={{
                        width: "20px",
                        height: "20px",
                      }}
                    />

                    <span
                      className="text-gray-600"
                      style={{
                        fontSize: "14px",
                      }}
                    >
                      Reference Glossary
                    </span>
                  </div>

                </div>
              )}

            </section>

          </div>

        </div>

        {/* ================= ERROR MESSAGE ================= */}

        {error && (
          <div
            className="bg-red-50 border border-red-200 text-red-700 rounded-lg"
            style={{
              marginTop: "24px",
              padding: "14px 18px",
              fontSize: "14px",
            }}
          >
            {error}
          </div>
        )}

        {/* ================= BOTTOM BUTTONS ================= */}

        <div
          className="flex items-center justify-end"
          style={{
            gap: "14px",
            marginTop: "28px",
          }}
        >

          {/* Back */}

          <button
            onClick={() => navigate(-1)}
            disabled={isStarting}
            className="bg-white border border-gray-800 rounded-lg hover:bg-gray-100 transition flex items-center font-medium"
            style={{
              padding: "12px 26px",
              gap: "8px",
              opacity: isStarting ? 0.6 : 1,
            }}
          >
            <ArrowLeft
              style={{
                width: "18px",
                height: "18px",
              }}
            />

            Back
          </button>

          {/* Start Assessment */}

          <button
            onClick={handleStartAssessment}
            disabled={isStarting}
            className="bg-black text-white rounded-lg hover:bg-gray-800 transition flex items-center font-semibold"
            style={{
              padding: "12px 26px",
              gap: "8px",
              opacity: isStarting ? 0.7 : 1,
              cursor: isStarting
                ? "not-allowed"
                : "pointer",
            }}
          >
            {isStarting
              ? "Starting..."
              : isTechnical
              ? "Start Technical Assessment"
              : "Start Assessment"}

            {!isStarting && (
              <ArrowRight
                style={{
                  width: "18px",
                  height: "18px",
                }}
              />
            )}
          </button>

        </div>

      </main>

      {/* ================= FOOTER ================= */}

      <footer
        className="bg-white border-t border-gray-300"
        style={{
          padding: "24px 34px",
          marginTop: "10px",
        }}
      >
        <div
          className="mx-auto flex flex-col md:flex-row items-center justify-between"
          style={{
            maxWidth: "1400px",
            gap: "20px",
          }}
        >

          {/* Logo */}

          <div
            className="font-bold"
            style={{
              fontSize: "14px",
            }}
          >
            PREP.AI
          </div>

          {/* Links */}

          <div
            className="flex items-center text-gray-500"
            style={{
              gap: "28px",
              fontSize: "13px",
            }}
          >
            <span>Terms of Service</span>
            <span>Privacy Policy</span>
            <span>Contact Support</span>
          </div>

          {/* Copyright */}

          <div
            className="text-gray-500"
            style={{
              fontSize: "13px",
            }}
          >
            © 2024 PREP.AI Assessment Systems. All rights reserved.
          </div>

        </div>
      </footer>

    </div>
  );
}

export default AssessmentInstructions;