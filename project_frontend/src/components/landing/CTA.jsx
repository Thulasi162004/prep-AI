import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

function CTA() {
  const navigate = useNavigate();

  return (
    <section
      className="w-full"
      style={{
        paddingTop: "20px",
        paddingBottom: "40px",
        paddingLeft: "0px",
        paddingRight: "0px",
      }}
    >
      {/* CTA Card */}
      <div
        className="w-full rounded-3xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white"
        style={{
          paddingTop: "42px",
          paddingBottom: "42px",
          paddingLeft: "20px",
          paddingRight: "20px",
        }}
      >
        {/* Centered Content */}
        <div
          className="mx-auto flex flex-col items-center text-center"
          style={{
            width: "100%",
            maxWidth: "1100px",
          }}
        >

          {/* Heading */}
          <h2
            className="font-bold"
            style={{
              fontSize: "52px",
              lineHeight: "1.15",
              textAlign: "center",
              width: "100%",
              margin: "0",
            }}
          >
            Ready to Ace Your Next Interview?
          </h2>

          {/* Description */}
          <p
            className="text-blue-100"
            style={{
              fontSize: "20px",
              lineHeight: "1.7",
              maxWidth: "850px",
              textAlign: "center",
              marginTop: "18px",
              marginBottom: "0",
            }}
          >
            Join thousands of professionals using PREP.AI to improve
            interview performance, coding skills, and aptitude.
          </p>

          {/* Buttons */}
          <div
            className="flex items-center justify-center"
            style={{
              marginTop: "24px",
              gap: "32px",
            }}
          >
            {/* Get Started */}
            <button
              onClick={() => navigate("/signup")}
              className="bg-white text-blue-700 rounded-xl font-semibold hover:bg-gray-100 transition"
              style={{
                padding: "12px 28px",
                minWidth: "170px",
              }}
            >
              Get Started
            </button>

            {/* Schedule Demo */}
            <button
              className="border border-white rounded-xl font-semibold flex items-center justify-center hover:bg-white hover:text-blue-700 transition"
              style={{
                padding: "12px 28px",
                minWidth: "220px",
                gap: "10px",
              }}
            >
              Schedule Demo
              <ArrowRight size={18} />
            </button>
          </div>

        </div>
      </div>
    </section>
  );
}

export default CTA;