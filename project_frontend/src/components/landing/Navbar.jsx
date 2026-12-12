import { Bell, CircleHelp } from "lucide-react";
import { useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  return (
    <header className="w-full bg-white border-b border-gray-200">
      <div className="flex items-center justify-between h-20">

        {/* Logo */}
        <h1
          className="text-3xl font-bold text-gray-900"
          style={{ marginLeft: "32px" }}
        >
          PREP.AI
        </h1>

        {/* Navigation */}
        <nav className="flex items-center gap-10">

          <button
            onClick={() => navigate("/")}
            className="relative text-blue-600 font-medium text-lg py-2"
          >
            Home
            <span className="absolute left-0 right-0 -bottom-1 h-[2px] bg-blue-600"></span>
          </button>

          <button className="flex items-center gap-2 text-gray-800 text-lg hover:text-blue-600 transition">
            Assessments

            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          <button
            onClick={() => navigate("/interview")}
            className="text-gray-800 text-lg hover:text-blue-600 transition"
          >
            AI Interview
          </button>

          <button className="text-gray-800 text-lg hover:text-blue-600 transition">
            About Us
          </button>

        </nav>

        {/* Right Section */}
        <div className="flex items-center gap-8 mr-8">

          <button
            onClick={() => navigate("/login")}
            className="text-gray-800 text-lg hover:text-blue-600 transition"
          >
            Login
          </button>

          <button
            onClick={() => navigate("/signup")}
            className="bg-blue-600 text-white text-lg font-semibold px-3 py-1 rounded-lg hover:bg-blue-700 transition"
          >
            Sign Up
          </button>

          <button
            className="text-gray-600 hover:text-blue-600 transition"
            aria-label="Notifications"
          >
            <Bell size={27} />
          </button>

          <button
            className="text-gray-600 hover:text-blue-600 transition"
            aria-label="Help"
          >
            <CircleHelp size={27} />
          </button>

        </div>

      </div>
    </header>
  );
}

export default Navbar;