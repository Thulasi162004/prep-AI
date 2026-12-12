import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getCurrentUser } from "../../api/authApi";

import {
  updateProfile,
  getResume,
  deleteProfile,
} from "../../api/settingsApi";


function Settings() {
  const navigate = useNavigate();

  // =========================================================
  // PROFILE STATE
  // =========================================================

  const [loading, setLoading] = useState(true);

  const [isEditing, setIsEditing] = useState(false);

  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    phone: "",
  });

  const [originalProfile, setOriginalProfile] = useState({
    fullName: "",
    email: "",
    phone: "",
  });

  // =========================================================
  // RESUME STATE
  // =========================================================

  const [resume, setResume] = useState(null);

  const [resumeUrl, setResumeUrl] = useState(null);

  const [resumeFileName, setResumeFileName] = useState("");

  const [resumeLoading, setResumeLoading] = useState(true);

  const [resumeUploading, setResumeUploading] = useState(false);

  // =========================================================
  // LOAD PROFILE + RESUME
  // =========================================================

  useEffect(() => {
    const loadSettings = async () => {
      try {
        // -----------------------------------------------------
        // GET CURRENT USER
        // -----------------------------------------------------

        const user = await getCurrentUser();

        const userProfile = {
          fullName: user?.full_name || "",
          email: user?.email || "",
          phone: user?.phone || "",
        };

        setProfile(userProfile);
        setOriginalProfile(userProfile);

        // -----------------------------------------------------
        // GET RESUME
        // -----------------------------------------------------

        try {
          const resumeData = await getResume();

          if (resumeData?.resume_url) {
            setResumeUrl(resumeData.resume_url);

            /*
             * If backend later returns resume_filename,
             * this will use the original PDF name.
             */
            if (resumeData?.resume_filename) {
              setResumeFileName(
                resumeData.resume_filename
              );
            } else {
              setResumeFileName(
                extractResumeFileName(
                  resumeData.resume_url
                )
              );
            }
          } else {
            setResumeUrl(null);
            setResumeFileName("");
          }
        } catch (resumeError) {
          console.error(
            "Failed to load resume:",
            resumeError
          );

          setResumeUrl(null);
          setResumeFileName("");
        }
      } catch (error) {
        console.error(
          "Failed to load settings:",
          error
        );

        alert(
          error.response?.data?.detail ||
            error.response?.data?.message ||
            "Unable to load your profile."
        );
      } finally {
        setLoading(false);
        setResumeLoading(false);
      }
    };

    loadSettings();
  }, []);

  // =========================================================
  // EXTRACT RESUME FILE NAME
  // =========================================================

  const extractResumeFileName = (url) => {
    if (!url) {
      return "";
    }

    try {
      const urlObject = new URL(url);

      const pathName = urlObject.pathname;

      const fileName = pathName.split("/").pop();

      return decodeURIComponent(fileName || "");
    } catch (error) {
      console.error(
        "Failed to extract resume filename:",
        error
      );

      const cleanUrl = url.split("?")[0];

      const fileName = cleanUrl.split("/").pop();

      return decodeURIComponent(fileName || "");
    }
  };

  // =========================================================
  // PROFILE INPUT
  // =========================================================

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =========================================================
  // EDIT PROFILE
  // =========================================================

  const handleEditProfile = () => {
    setOriginalProfile(profile);
    setIsEditing(true);
  };

  // =========================================================
  // CANCEL PROFILE EDIT
  // =========================================================

  const handleCancelEdit = () => {
    setProfile(originalProfile);
    setIsEditing(false);
  };

  // =========================================================
  // SAVE PROFILE
  // PUT /auth/profile
  // =========================================================

  const handleSaveProfile = async () => {
    try {
      const updatedUser = await updateProfile({
        full_name: profile.fullName,
        phone: profile.phone,
      });

      console.log(
        "Profile updated successfully:",
        updatedUser
      );

      const updatedProfile = {
        fullName:
          updatedUser?.full_name ||
          profile.fullName,

        email:
          updatedUser?.email ||
          profile.email,

        phone:
          updatedUser?.phone ||
          profile.phone,
      };

      setProfile(updatedProfile);

      setOriginalProfile(updatedProfile);

      setIsEditing(false);

      alert("Profile updated successfully.");
    } catch (error) {
      console.error(
        "PROFILE UPDATE ERROR:",
        error
      );

      console.error(
        "STATUS:",
        error.response?.status
      );

      console.error(
        "BACKEND RESPONSE:",
        error.response?.data
      );

      alert(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          `Failed to update profile. Status: ${
            error.response?.status || "Unknown"
          }`
      );
    }
  };

  // =========================================================
  // RESUME FILE SELECTION
  // =========================================================

  const handleResumeChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Please upload a PDF or DOCX file.");

      e.target.value = "";

      return;
    }

    setResume(file);
  };

  // =========================================================
  // UPDATE RESUME
  // PUT /auth/profile
  // =========================================================

  const handleResumeUpload = async () => {
    if (!resume) {
      alert("Please select a resume first.");
      return;
    }

    try {
      setResumeUploading(true);

      const updatedUser = await updateProfile({
        full_name: profile.fullName,
        phone: profile.phone,
        resume: resume,
      });

      console.log(
        "Resume updated successfully:",
        updatedUser
      );

      // -----------------------------------------------------
      // GET UPDATED RESUME
      // -----------------------------------------------------

      const resumeData = await getResume();

      if (resumeData?.resume_url) {
        setResumeUrl(resumeData.resume_url);

        /*
         * Prefer original filename returned by backend.
         */
        if (resumeData?.resume_filename) {
          setResumeFileName(
            resumeData.resume_filename
          );
        } else {
          setResumeFileName(
            extractResumeFileName(
              resumeData.resume_url
            )
          );
        }
      } else {
        setResumeUrl(null);
        setResumeFileName("");
      }

      setResume(null);

      alert("Resume updated successfully.");
    } catch (error) {
      console.error(
        "RESUME UPDATE ERROR:",
        error
      );

      console.error(
        "STATUS:",
        error.response?.status
      );

      console.error(
        "BACKEND RESPONSE:",
        error.response?.data
      );

      alert(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          `Failed to update resume. Status: ${
            error.response?.status || "Unknown"
          }`
      );
    } finally {
      setResumeUploading(false);
    }
  };

  // =========================================================
  // CANCEL SELECTED RESUME
  // =========================================================

  const handleRemoveResume = () => {
    setResume(null);

    const input =
      document.getElementById("resume-upload");

    if (input) {
      input.value = "";
    }
  };

  // =========================================================
  // VIEW RESUME
  // =========================================================

  const handleViewResume = () => {
    if (!resumeUrl) {
      alert("No resume available.");
      return;
    }

    window.open(
      resumeUrl,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // =========================================================
  // DELETE PROFILE
  // DELETE /auth/profile
  // =========================================================

  const handleDeleteProfile = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your profile? This action cannot be undone."
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteProfile();

      // Remove JWT token
      localStorage.removeItem("access_token");

      alert(
        "Your profile has been deleted successfully."
      );

      // Redirect to login
      navigate("/login");
    } catch (error) {
      console.error(
        "DELETE PROFILE ERROR:",
        error
      );

      console.error(
        "STATUS:",
        error.response?.status
      );

      console.error(
        "BACKEND RESPONSE:",
        error.response?.data
      );

      alert(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          `Failed to delete profile. Status: ${
            error.response?.status || "Unknown"
          }`
      );
    }
  };

  // =========================================================
  // LOGOUT
  // =========================================================

  const handleLogout = () => {
    localStorage.removeItem("access_token");

    navigate("/login");
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8f9fb]">
        <p className="text-gray-500 text-[16px]">
          Loading profile...
        </p>
      </div>
    );
  }

  // =========================================================
  // MAIN UI
  // =========================================================

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-[#111111]">

      {/* =====================================================
          NAVBAR
      ===================================================== */}

      <header
        className="w-full bg-white border-b border-gray-200 flex items-center justify-between"
        style={{
          height: "68px",
          padding: "0 32px",
        }}
      >

        {/* LOGO */}

        <div
          className="font-bold text-gray-950"
          style={{
            fontSize: "18px",
          }}
        >
          PREP.AI
        </div>

        {/* CENTER NAV */}

        <nav
          className="hidden md:flex items-center"
          style={{
            gap: "38px",
          }}
        >

          <button
            onClick={() => navigate("/dashboard")}
            className="text-[#52627a] hover:text-gray-950 transition"
            style={{
              fontSize: "16px",
            }}
          >
            Dashboard
          </button>

          <button
            onClick={() =>
              navigate("/aptitude/history")
            }
            className="text-[#52627a] hover:text-gray-950 transition"
            style={{
              fontSize: "16px",
            }}
          >
            History
          </button>

          <button
            className="text-[#52627a] hover:text-gray-950 transition"
            style={{
              fontSize: "16px",
            }}
          >
            Insights
          </button>

        </nav>

        {/* RIGHT NAV */}

        <div
          className="flex items-center"
          style={{
            gap: "24px",
          }}
        >

          {/* BELL */}

          <button
            className="text-[#52627a] hover:text-gray-950 transition"
            aria-label="Notifications"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M18 8C18 4.686 15.314 2 12 2C8.686 2 6 4.686 6 8C6 13 4 14 4 16H20C20 14 18 13 18 8Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              <path
                d="M10 20C10.5 21 11.5 22 12 22C12.5 22 13.5 21 14 20"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>

          {/* HELP */}

          <button
            className="text-[#52627a] hover:text-gray-950 transition"
            aria-label="Help"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                strokeWidth="2"
              />

              <path
                d="M9.5 9C9.7 7.8 10.7 7 12 7C13.5 7 14.5 7.9 14.5 9.2C14.5 10.3 13.8 11 12.8 11.6C11.9 12.1 11.5 12.7 11.5 14"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />

              <circle
                cx="12"
                cy="17"
                r="1"
                fill="currentColor"
              />
            </svg>
          </button>

          {/* DIVIDER */}

          <div
            className="bg-gray-200"
            style={{
              width: "1px",
              height: "28px",
            }}
          />

          {/* PROFILE */}

          <button
            onClick={() => navigate("/settings")}
            className="font-semibold text-gray-950"
            style={{
              padding: "8px 14px",
              borderBottom: "2px solid #111111",
              fontSize: "15px",
            }}
          >
            Profile
          </button>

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

            <h2
              className="text-[27px] leading-tight font-semibold"
            >
              Candidate
              <br />
              Portal
            </h2>

            <p
              className="mt-1 text-[17px] text-gray-500"
            >
              Professional Track
            </p>

            {/* START NEW TEST */}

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

            {/* NAVIGATION */}

            <nav
              style={{
                marginTop: "45px",
              }}
            >

              {/* DASHBOARD */}

              <button
                onClick={() =>
                  navigate("/dashboard")
                }
                className="w-full flex items-center gap-5 rounded-lg text-[#52627a] hover:bg-[#cfe0fb] transition"
                style={{
                  padding: "14px 18px",
                }}
              >
                <span
                  style={{
                    width: "23px",
                    textAlign: "center",
                    fontSize: "20px",
                  }}
                >
                  ▦
                </span>

                <span className="text-[16px] font-medium">
                  Dashboard
                </span>
              </button>

              {/* ASSESSMENTS */}

              <button
                onClick={() =>
                  navigate(
                    "/aptitude/instructions"
                  )
                }
                className="w-full flex items-center gap-5 rounded-lg text-[#52627a] hover:bg-[#cfe0fb] transition"
                style={{
                  padding: "14px 18px",
                  marginTop: "8px",
                }}
              >
                <span
                  style={{
                    width: "23px",
                    textAlign: "center",
                    fontSize: "20px",
                  }}
                >
                  ▤
                </span>

                <span className="text-[16px] font-medium">
                  Assessments
                </span>
              </button>

              {/* HISTORY */}

              <button
                onClick={() =>
                  navigate(
                    "/aptitude/history"
                  )
                }
                className="w-full flex items-center gap-5 rounded-lg text-[#52627a] hover:bg-[#cfe0fb] transition"
                style={{
                  padding: "14px 18px",
                  marginTop: "8px",
                }}
              >
                <span
                  style={{
                    width: "23px",
                    textAlign: "center",
                    fontSize: "20px",
                  }}
                >
                  ◔
                </span>

                <span className="text-[16px] font-medium">
                  History
                </span>
              </button>

              {/* ANALYTICS */}

              <button
                className="w-full flex items-center gap-5 rounded-lg text-[#52627a] hover:bg-[#cfe0fb] transition"
                style={{
                  padding: "14px 18px",
                  marginTop: "8px",
                }}
              >
                <span
                  style={{
                    width: "23px",
                    textAlign: "center",
                    fontSize: "20px",
                  }}
                >
                  ▥
                </span>

                <span className="text-[16px] font-medium">
                  Analytics
                </span>
              </button>

              {/* SETTINGS */}

              <button
                onClick={() =>
                  navigate("/settings")
                }
                className="w-full flex items-center gap-5 rounded-lg bg-[#cfe0fb] text-[#111827]"
                style={{
                  padding: "14px 18px",
                  marginTop: "8px",
                }}
              >
                <span
                  style={{
                    width: "23px",
                    textAlign: "center",
                    fontSize: "20px",
                  }}
                >
                  ⚙
                </span>

                <span className="text-[16px] font-semibold">
                  Settings
                </span>
              </button>

            </nav>

          </div>

        </aside>

        {/* ===================================================
            MAIN CONTENT
        =================================================== */}

        <main
          className="flex-1"
          style={{
            padding: "32px 34px 70px",
          }}
        >

          {/* =================================================
              PROFILE BANNER
          ================================================= */}

          <div
            className="relative overflow-hidden rounded-2xl bg-[#dce8f2]"
            style={{
              height: "194px",
            }}
          >

            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, #a8c6db 0%, #e8eef3 48%, #8faec5 100%)",
              }}
            />

            <div
              className="absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  "linear-gradient(120deg, transparent 40%, rgba(255,255,255,0.7) 40%, rgba(255,255,255,0.7) 42%, transparent 42%), linear-gradient(60deg, transparent 60%, rgba(80,120,150,0.3) 60%, rgba(80,120,150,0.3) 62%, transparent 62%)",
                backgroundSize:
                  "180px 180px",
              }}
            />

            {/* LOGOUT */}

            <button
              onClick={handleLogout}
              className="absolute right-8 top-1/2 -translate-y-1/2 bg-white rounded-lg font-semibold text-gray-900 hover:bg-gray-50 transition"
              style={{
                padding: "12px 22px",
                fontSize: "15px",
              }}
            >
              <span
                style={{
                  marginRight: "8px",
                  color: "#dc2626",
                  fontSize: "18px",
                }}
              >
                ⇥
              </span>

              Logout
            </button>

          </div>

          {/* =================================================
              PROFILE INFORMATION
          ================================================= */}

          <div
            className="grid grid-cols-1 xl:grid-cols-[0.8fr_1.2fr]"
            style={{
              gap: "24px",
              marginTop: "68px",
            }}
          >

            {/* =================================================
                OVERALL STATISTICS
            ================================================= */}

            <div
              className="bg-white border border-gray-300 rounded-xl"
              style={{
                padding: "28px",
              }}
            >

              <h2
                className="font-semibold text-gray-950"
                style={{
                  fontSize: "20px",
                }}
              >
                Overall Statistics
              </h2>

              <div
                className="grid grid-cols-2"
                style={{
                  gap: "28px 20px",
                  marginTop: "28px",
                }}
              >

                <div>
                  <p className="text-gray-500 text-[13px]">
                    Tests Taken
                  </p>

                  <p
                    className="font-bold text-gray-950"
                    style={{
                      fontSize: "26px",
                      marginTop: "6px",
                    }}
                  >
                    12
                  </p>
                </div>

                <div>
                  <p className="text-gray-500 text-[13px]">
                    Average Score
                  </p>

                  <p
                    className="font-bold text-gray-950"
                    style={{
                      fontSize: "26px",
                      marginTop: "6px",
                    }}
                  >
                    78%
                  </p>
                </div>

                <div>
                  <p className="text-gray-500 text-[13px]">
                    Best Score
                  </p>

                  <p
                    className="font-bold text-gray-950"
                    style={{
                      fontSize: "26px",
                      marginTop: "6px",
                    }}
                  >
                    92%
                  </p>
                </div>

                <div>
                  <p className="text-gray-500 text-[13px]">
                    Time Spent
                  </p>

                  <p
                    className="font-bold text-gray-950"
                    style={{
                      fontSize: "26px",
                      marginTop: "6px",
                    }}
                  >
                    4h 32m
                  </p>
                </div>

              </div>

            </div>

            {/* =================================================
                PERSONAL INFORMATION
            ================================================= */}

            <div
              className="bg-white border border-gray-300 rounded-xl"
              style={{
                padding: "28px",
              }}
            >

              <div className="flex items-center justify-between">

                <h2
                  className="font-semibold text-gray-950"
                  style={{
                    fontSize: "20px",
                  }}
                >
                  Personal Information
                </h2>

                {!isEditing && (
                  <button
                    onClick={handleEditProfile}
                    className="font-semibold text-gray-900 hover:text-gray-600 transition"
                    style={{
                      fontSize: "14px",
                    }}
                  >
                    Edit Profile
                  </button>
                )}

              </div>

              {!isEditing ? (

                <div
                  className="grid grid-cols-1 md:grid-cols-2"
                  style={{
                    columnGap: "32px",
                    rowGap: "24px",
                    marginTop: "28px",
                  }}
                >

                  {/* FULL NAME */}

                  <div>
                    <p
                      className="text-gray-500 font-medium uppercase"
                      style={{
                        fontSize: "12px",
                        letterSpacing:
                          "0.5px",
                      }}
                    >
                      Full Name
                    </p>

                    <p
                      className="font-medium text-gray-900"
                      style={{
                        fontSize: "15px",
                        marginTop: "7px",
                      }}
                    >
                      {profile.fullName ||
                        "Not provided"}
                    </p>
                  </div>

                  {/* EMAIL */}

                  <div>
                    <p
                      className="text-gray-500 font-medium uppercase"
                      style={{
                        fontSize: "12px",
                        letterSpacing:
                          "0.5px",
                      }}
                    >
                      Email Address
                    </p>

                    <p
                      className="font-medium text-gray-900"
                      style={{
                        fontSize: "15px",
                        marginTop: "7px",
                      }}
                    >
                      {profile.email ||
                        "Not provided"}
                    </p>
                  </div>

                  {/* PHONE */}

                  <div>
                    <p
                      className="text-gray-500 font-medium uppercase"
                      style={{
                        fontSize: "12px",
                        letterSpacing:
                          "0.5px",
                      }}
                    >
                      Phone
                    </p>

                    <p
                      className="font-medium text-gray-900"
                      style={{
                        fontSize: "15px",
                        marginTop: "7px",
                      }}
                    >
                      {profile.phone ||
                        "Not provided"}
                    </p>
                  </div>

                </div>

              ) : (

                <div>

                  {/* EDIT FORM */}

                  <div
                    className="grid grid-cols-1 md:grid-cols-2"
                    style={{
                      columnGap: "32px",
                      rowGap: "22px",
                      marginTop: "28px",
                    }}
                  >

                    {/* FULL NAME */}

                    <div>
                      <label
                        className="block text-gray-600 font-medium"
                        style={{
                          fontSize: "13px",
                          marginBottom: "8px",
                        }}
                      >
                        Full Name
                      </label>

                      <input
                        type="text"
                        name="fullName"
                        value={
                          profile.fullName
                        }
                        onChange={
                          handleProfileChange
                        }
                        className="w-full border border-gray-300 rounded-lg outline-none focus:border-gray-500"
                        style={{
                          padding:
                            "11px 13px",
                          fontSize: "14px",
                        }}
                      />
                    </div>

                    {/* EMAIL */}

                    <div>
                      <label
                        className="block text-gray-600 font-medium"
                        style={{
                          fontSize: "13px",
                          marginBottom: "8px",
                        }}
                      >
                        Email Address
                      </label>

                      <input
                        type="email"
                        value={
                          profile.email
                        }
                        disabled
                        className="w-full border border-gray-300 rounded-lg bg-gray-100 text-gray-500 outline-none"
                        style={{
                          padding:
                            "11px 13px",
                          fontSize: "14px",
                        }}
                      />
                    </div>

                    {/* PHONE */}

                    <div>
                      <label
                        className="block text-gray-600 font-medium"
                        style={{
                          fontSize: "13px",
                          marginBottom: "8px",
                        }}
                      >
                        Phone Number
                      </label>

                      <input
                        type="text"
                        name="phone"
                        value={
                          profile.phone
                        }
                        onChange={
                          handleProfileChange
                        }
                        className="w-full border border-gray-300 rounded-lg outline-none focus:border-gray-500"
                        style={{
                          padding:
                            "11px 13px",
                          fontSize: "14px",
                        }}
                      />
                    </div>

                  </div>

                  {/* ACTIONS */}

                  <div
                    className="border-t border-gray-200 flex items-center"
                    style={{
                      marginTop: "28px",
                      paddingTop: "20px",
                      gap: "12px",
                    }}
                  >

                    <button
                      onClick={
                        handleSaveProfile
                      }
                      className="bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition"
                      style={{
                        padding:
                          "11px 20px",
                        fontSize: "14px",
                      }}
                    >
                      Save Changes
                    </button>

                    <button
                      onClick={
                        handleCancelEdit
                      }
                      className="border border-gray-300 rounded-lg font-semibold text-gray-600 hover:bg-gray-50 transition"
                      style={{
                        padding:
                          "11px 20px",
                        fontSize: "14px",
                      }}
                    >
                      Cancel
                    </button>

                  </div>

                </div>
              )}

            </div>

          </div>

          {/* =================================================
              SECURITY
          ================================================= */}

          <div
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              marginTop: "24px",
              padding: "28px",
            }}
          >

            <h2
              className="font-semibold text-gray-950"
              style={{
                fontSize: "20px",
              }}
            >
              Security
            </h2>

            <div
              className="flex items-center justify-between"
              style={{
                paddingTop: "24px",
              }}
            >

              <div>
                <p
                  className="font-medium text-gray-900"
                  style={{
                    fontSize: "15px",
                  }}
                >
                  Password
                </p>

                <p
                  className="text-gray-500"
                  style={{
                    marginTop: "6px",
                    fontSize: "13px",
                  }}
                >
                  ••••••••••••
                </p>
              </div>

              <button
                className="border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition"
                style={{
                  padding: "10px 18px",
                  fontSize: "14px",
                }}
              >
                Change Password
              </button>

            </div>

          </div>

          {/* =================================================
              RESUME MANAGEMENT
          ================================================= */}

          <div
            className="bg-white border border-gray-300 rounded-xl"
            style={{
              marginTop: "24px",
              padding: "28px",
            }}
          >

            <h2
              className="font-semibold text-gray-950"
              style={{
                fontSize: "20px",
              }}
            >
              Resume Management
            </h2>

            {/* CURRENT RESUME */}

            <div
              className="flex items-center justify-between border border-gray-200 rounded-lg"
              style={{
                marginTop: "24px",
                padding: "18px 20px",
              }}
            >

              <div>
                <p
                  className="font-medium text-gray-900"
                  style={{
                    fontSize: "15px",
                  }}
                >
                  Current Resume
                </p>

                <p
                  className="text-gray-500"
                  style={{
                    marginTop: "5px",
                    fontSize: "13px",
                  }}
                >
                  {resume
                    ? resume.name
                    : resumeFileName ||
                      (resumeUrl
                        ? "Resume available"
                        : "No resume uploaded")}
                </p>
              </div>

              <span
                className="text-gray-400"
                style={{
                  fontSize: "13px",
                }}
              >
                {resume
                  ? resume.type ===
                    "application/pdf"
                    ? "PDF"
                    : "DOCX"
                  : resumeUrl
                  ? "PDF"
                  : "PDF / DOCX"}
              </span>

            </div>

            {/* RESUME ACTIONS */}

            <div
              className="flex items-center flex-wrap"
              style={{
                gap: "12px",
                marginTop: "20px",
              }}
            >

              {/* UPLOAD */}

              <label
                htmlFor="resume-upload"
                className={`rounded-lg font-semibold transition inline-flex items-center ${
                  resumeUploading
                    ? "bg-gray-400 text-white cursor-not-allowed"
                    : "bg-black text-white hover:bg-gray-800 cursor-pointer"
                }`}
                style={{
                  padding: "11px 20px",
                  fontSize: "14px",
                }}
              >
                {resume
                  ? "Choose Another Resume"
                  : "Upload New Resume"}
              </label>

              <input
                id="resume-upload"
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={
                  handleResumeChange
                }
                disabled={
                  resumeUploading
                }
                className="hidden"
              />

              {/* UPDATE */}

              {resume && (
                <button
                  onClick={
                    handleResumeUpload
                  }
                  disabled={
                    resumeUploading
                  }
                  className={`rounded-lg font-semibold transition ${
                    resumeUploading
                      ? "bg-gray-400 text-white cursor-not-allowed"
                      : "bg-black text-white hover:bg-gray-800"
                  }`}
                  style={{
                    padding: "11px 20px",
                    fontSize: "14px",
                  }}
                >
                  {resumeUploading
                    ? "Updating..."
                    : "Update Resume"}
                </button>
              )}

              {/* VIEW */}

              {!resumeLoading &&
                resumeUrl && (
                  <button
                    onClick={
                      handleViewResume
                    }
                    className="border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition"
                    style={{
                      padding:
                        "11px 20px",
                      fontSize: "14px",
                    }}
                  >
                    View Resume
                  </button>
                )}

              {/* CANCEL */}

              {resume && (
                <button
                  onClick={
                    handleRemoveResume
                  }
                  disabled={
                    resumeUploading
                  }
                  className="border border-gray-300 rounded-lg font-semibold text-gray-600 hover:bg-gray-50 transition disabled:opacity-50"
                  style={{
                    padding:
                      "11px 20px",
                    fontSize: "14px",
                  }}
                >
                  Cancel
                </button>
              )}

            </div>

            {/* SELECTED FILE */}

            {resume && (
              <div
                className="mt-4 rounded-lg bg-gray-50 border border-gray-200"
                style={{
                  padding: "12px 15px",
                }}
              >

                <p
                  className="text-gray-700 font-medium"
                  style={{
                    fontSize: "13px",
                  }}
                >
                  Selected file:
                </p>

                <p
                  className="text-gray-500"
                  style={{
                    marginTop: "4px",
                    fontSize: "13px",
                  }}
                >
                  {resume.name}
                </p>

              </div>
            )}

          </div>

          {/* =================================================
              DELETE PROFILE
          ================================================= */}

          <div
            className="bg-white border border-red-200 rounded-xl"
            style={{
              marginTop: "24px",
              padding: "28px",
            }}
          >

            <h2
              className="font-semibold text-gray-950"
              style={{
                fontSize: "20px",
              }}
            >
              Delete Account
            </h2>

            <p
              className="text-gray-500"
              style={{
                marginTop: "8px",
                fontSize: "13px",
                lineHeight: "1.6",
              }}
            >
              Permanently delete your profile and
              account. This action cannot be undone.
            </p>

            <button
              onClick={
                handleDeleteProfile
              }
              className="border border-red-500 text-red-600 rounded-lg font-semibold hover:bg-red-50 transition"
              style={{
                marginTop: "18px",
                padding: "11px 20px",
                fontSize: "14px",
              }}
            >
              Delete Profile
            </button>

          </div>

        </main>

      </div>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer
        className="bg-white border-t border-gray-300"
        style={{
          padding: "20px 32px",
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
            © 2026 PREP.AI Assessment Systems.
            All rights reserved.
          </div>

        </div>

      </footer>

    </div>
  );
}


export default Settings;