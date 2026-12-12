import { ArrowRight, Lock, Mail } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { loginUser } from "../../api/authApi";
import { saveToken } from "../../utils/token";
import { useAuth } from "../../hooks/useAuth";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const response = await loginUser({
        email,
        password,
      });

      saveToken(response.access_token);

      // Load the logged-in user's profile into AuthContext
      await login();

      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Invalid email or password."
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

        {/* Login Card */}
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
          <h2 className="text-4xl font-bold text-gray-900">
            Welcome Back
          </h2>

          {/* Description */}
          <p
            className="text-gray-500 leading-relaxed"
            style={{
              marginTop: "12px",
            }}
          >
            Enter your credentials to access your portal.
          </p>

          <form
            onSubmit={handleLogin}
            style={{
              marginTop: "26px",
            }}
          >

            {/* Email */}
            <div>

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
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="ml-3 flex-1 bg-transparent outline-none placeholder:text-gray-400 min-w-0"
                />
              </div>

            </div>

            {/* Password */}
            <div
              style={{
                marginTop: "22px",
              }}
            >

              <div className="flex justify-between items-center">

                <label className="text-sm font-medium text-gray-700">
                  Password
                </label>

                <button
                  type="button"
                  className="text-xs text-blue-600 hover:underline"
                >
                  Forgot Password?
                </button>

              </div>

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
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="ml-3 flex-1 bg-transparent outline-none placeholder:text-gray-400 min-w-0"
                />
              </div>

            </div>

            {/* Error */}
            {error && (
              <p
                className="text-sm text-red-500"
                style={{
                  marginTop: "12px",
                }}
              >
                {error}
              </p>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-black text-white rounded-lg font-semibold flex items-center justify-center gap-3 hover:bg-gray-900 transition disabled:opacity-70 disabled:cursor-not-allowed"
              style={{
                marginTop: "24px",
              }}
            >
              {loading ? (
                "Logging in..."
              ) : (
                <>
                  Login
                  <ArrowRight size={18} />
                </>
              )}
            </button>

            {/* Divider */}
            <div
              className="flex items-center"
              style={{
                marginTop: "22px",
                marginBottom: "22px",
              }}
            >
              <div className="flex-1 border-t border-gray-300"></div>

              <span className="mx-4 text-xs text-gray-400 font-medium">
                OR
              </span>

              <div className="flex-1 border-t border-gray-300"></div>
            </div>

            {/* Sign Up */}
            <button
              type="button"
              onClick={() => navigate("/signup")}
              className="w-full h-12 rounded-lg border border-gray-300 hover:bg-gray-50 transition"
            >
              Sign Up
            </button>

          </form>

        </div>

        {/* Footer */}
        <p className="text-center mt-6 text-xs text-gray-500">
          AI Assessment Systems.
          <span className="mx-1">
            All rights reserved.
          </span>
        </p>

      </div>

    </div>
  );
}

export default Login;