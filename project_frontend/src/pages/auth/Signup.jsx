import {
  Eye,
  EyeOff,
  FileText,
  Lock,
  Mail,
  Phone,
  User,
} from "lucide-react";

import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { signupUser } from "../../api/authApi";

function Signup() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
  });

  const [resume, setResume] = useState(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleResumeChange = (e) => {
    setResume(e.target.files[0]);
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const data = new FormData();

      data.append("full_name", formData.full_name);
      data.append("email", formData.email);
      data.append("phone", formData.phone);
      data.append("password", formData.password);
      data.append("resume", resume);

      await signupUser(data);

      setSuccess("Account created successfully!");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Signup failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center px-4 py-10">

      <div className="w-full max-w-[440px]">

        {/* Logo */}
        <div className="text-center mb-8">

          <h1 className="text-3xl font-bold text-black">
            PREP.AI
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Precision assessment for professionals.
          </p>

        </div>

        {/* Signup Card */}
        <div
          className="bg-white rounded-xl border border-gray-200 shadow-lg"
          style={{
            paddingTop: "32px",
            paddingBottom: "32px",
            paddingLeft: "32px",
            paddingRight: "32px",
          }}
        >

          {/* Heading */}
          <h2 className="text-3xl font-bold text-gray-900">
            Create your account
          </h2>

          {/* Description */}
          <p
            className="text-sm text-gray-500"
            style={{
              marginTop: "10px",
            }}
          >
            Join the next generation of professional evaluation.
          </p>

          <form
            onSubmit={handleSignup}
            style={{
              marginTop: "24px",
            }}
          >

            {/* Full Name */}
            <div>

              <label className="block text-sm font-medium text-gray-700">
                Full Name
              </label>

              <div
                className="flex items-center h-12 border border-gray-300 rounded-lg px-4"
                style={{
                  marginTop: "8px",
                }}
              >

                <User
                  size={18}
                  className="text-gray-400 flex-shrink-0"
                />

                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  required
                  className="ml-3 flex-1 min-w-0 bg-transparent outline-none placeholder:text-gray-400"
                />

              </div>

            </div>

            {/* Email */}
            <div
              style={{
                marginTop: "18px",
              }}
            >

              <label className="block text-sm font-medium text-gray-700">
                Email Address
              </label>

              <div
                className="flex items-center h-12 border border-gray-300 rounded-lg px-4"
                style={{
                  marginTop: "8px",
                }}
              >

                <Mail
                  size={18}
                  className="text-gray-400 flex-shrink-0"
                />

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@company.com"
                  required
                  className="ml-3 flex-1 min-w-0 bg-transparent outline-none placeholder:text-gray-400"
                />

              </div>

            </div>

            {/* Phone */}
            <div
              style={{
                marginTop: "18px",
              }}
            >

              <div className="flex justify-between items-center">

                <label className="text-sm font-medium text-gray-700">
                  Phone Number
                </label>

                <span className="text-xs text-gray-400">
                  Optional
                </span>

              </div>

              <div
                className="flex items-center h-12 border border-gray-300 rounded-lg px-4"
                style={{
                  marginTop: "8px",
                }}
              >

                <Phone
                  size={18}
                  className="text-gray-400 flex-shrink-0"
                />

                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 9876543210"
                  className="ml-3 flex-1 min-w-0 bg-transparent outline-none placeholder:text-gray-400"
                />

              </div>

            </div>

            {/* Password */}
            <div
              style={{
                marginTop: "18px",
              }}
            >

              <label className="block text-sm font-medium text-gray-700">
                Password
              </label>

              <div
                className="flex items-center h-12 border border-gray-300 rounded-lg px-4"
                style={{
                  marginTop: "8px",
                }}
              >

                <Lock
                  size={18}
                  className="text-gray-400 flex-shrink-0"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                  className="ml-3 flex-1 min-w-0 bg-transparent outline-none placeholder:text-gray-400"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-gray-600 flex-shrink-0"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>

              </div>

            </div>

            {/* Resume Upload */}
            <div
              style={{
                marginTop: "20px",
              }}
            >

              <label className="block text-sm font-medium text-gray-700">
                Resume Upload
              </label>

              <label
                htmlFor="resume"
                className="flex flex-col items-center justify-center h-40 rounded-xl border-2 border-dashed border-gray-300 cursor-pointer hover:border-gray-400 transition"
                style={{
                  marginTop: "8px",
                }}
              >

                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">

                  <FileText
                    size={22}
                    className="text-gray-600"
                  />

                </div>

                <p className="font-medium text-gray-700 text-sm">
                  Click or drag to upload
                </p>

                <p className="text-xs text-gray-400 mt-1">
                  PDF, DOCX up to 5MB
                </p>

                {resume && (
                  <p className="mt-2 text-xs font-medium text-green-600 text-center px-3 truncate max-w-full">
                    {resume.name}
                  </p>
                )}

                <input
                  id="resume"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeChange}
                  className="hidden"
                />

              </label>

            </div>

            {/* Error */}
            {error && (
              <p
                className="text-sm text-red-500"
                style={{
                  marginTop: "10px",
                }}
              >
                {error}
              </p>
            )}

            {/* Success */}
            {success && (
              <p
                className="text-sm text-green-600"
                style={{
                  marginTop: "10px",
                }}
              >
                {success}
              </p>
            )}

            {/* Create Account */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-black text-white rounded-lg font-semibold hover:bg-gray-900 transition disabled:opacity-70 disabled:cursor-not-allowed"
              style={{
                marginTop: "20px",
              }}
            >
              {loading
                ? "Creating Account..."
                : "Create Account"}
            </button>

            {/* Login Link */}
            <div
              className="text-center text-sm text-gray-500"
              style={{
                marginTop: "18px",
              }}
            >

              Already have an account?

              <button
                type="button"
                onClick={() => navigate("/login")}
                className="ml-2 font-semibold text-black hover:underline"
              >
                Log In
              </button>

            </div>

          </form>

        </div>

        {/* Footer */}
        <footer className="mt-6 text-center">

          <div className="text-[10px] uppercase tracking-wider text-gray-400 space-x-6">

            <button
              type="button"
              className="hover:text-gray-700"
            >
              Terms of Service
            </button>

            <button
              type="button"
              className="hover:text-gray-700"
            >
              Privacy Policy
            </button>

          </div>

          <p className="mt-3 text-xs text-gray-400">
            PREP.AI. All rights reserved.
          </p>

        </footer>

      </div>

    </div>
  );
}

export default Signup;