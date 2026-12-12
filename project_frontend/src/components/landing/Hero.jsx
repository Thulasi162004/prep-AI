import { ArrowRight, Play } from "lucide-react";
import { useNavigate } from "react-router-dom";
import InterviewCard from "./InterviewCard";

function Hero() {
  const navigate = useNavigate();

  return (
    <section
      className="max-w-7xl mx-auto"
      style={{
        paddingTop: "40px",
        paddingBottom: "80px",
        paddingLeft: "48px",
        paddingRight: "48px",
      }}
    >
      <div className="grid lg:grid-cols-2 items-center gap-20">

        {/* LEFT SECTION */}
        <div
          style={{
            paddingLeft: "32px",
            paddingRight: "20px",
          }}
        >

          {/* Badge */}
          <div className="inline-flex items-center rounded-full bg-blue-50 border border-blue-200 px-4 py-2">
            <span className="text-blue-700 text-sm font-medium">
              🚀 New: AI Behavioral Simulator
            </span>
          </div>

          {/* Heading */}
          <h1
            className="text-6xl font-bold leading-[1.15] text-gray-900"
            style={{
              marginTop: "32px",
            }}
          >
            Master Your Next
            <br />

            <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">
              Career Move
            </span>
          </h1>

          {/* Description */}
          <p
            className="text-lg leading-8 text-gray-600 max-w-xl"
            style={{
              marginTop: "28px",
            }}
          >
            Comprehensive AI-powered assessment platform helping
            professionals prepare for interviews, evaluate skills,
            and accelerate career growth with personalized insights.
          </p>

          {/* Buttons */}
          <div
            className="flex items-center"
            style={{
              marginTop: "32px",
              gap: "32px",
            }}
          >
            {/* Get Started */}
            <button
              onClick={() => navigate("/signup")}
              className="flex items-center bg-black text-white rounded-xl font-semibold hover:bg-gray-900 transition"
              style={{
                padding: "14px 24px",
                gap: "10px",
              }}
            >
              Get Started
              <ArrowRight size={18} />
            </button>

            {/* View Demo */}
            <button
              className="flex items-center border border-gray-300 rounded-xl font-semibold hover:bg-gray-50 transition"
              style={{
                padding: "14px 24px",
                gap: "10px",
              }}
            >
              <Play size={18} />
              View Demo
            </button>
          </div>

          {/* Trusted Text */}
          <p
            className="text-sm text-gray-500"
            style={{
              marginTop: "24px",
            }}
          >
            ⭐ Trusted by
            <span className="font-semibold text-gray-900 mx-1">
              12,000+
            </span>
            professionals worldwide
          </p>

        </div>

        {/* RIGHT SECTION */}
        <div className="hidden lg:block relative translate-y-6">
          <InterviewCard />
        </div>

      </div>
    </section>
  );
}

export default Hero;