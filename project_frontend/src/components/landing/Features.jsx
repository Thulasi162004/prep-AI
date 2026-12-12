import {
  Brain,
  BarChart3,
  Code2,
  FileCheck,
  ArrowRight,
} from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "AI Interview Simulation",
    description:
      "Practice with realistic AI-powered interviews and receive instant feedback.",
  },
  {
    icon: BarChart3,
    title: "Skill Analytics",
    description:
      "Track your strengths, weaknesses, and progress with detailed analytics.",
  },
  {
    icon: Code2,
    title: "Coding Assessments",
    description:
      "Solve coding challenges with automated evaluation and scoring.",
  },
  {
    icon: FileCheck,
    title: "Aptitude Testing",
    description:
      "Prepare using quantitative, logical, and verbal aptitude assessments.",
  },
];

function Features() {
  return (
    <section
      className="bg-white w-full"
      style={{
        paddingTop: "30px",
        paddingBottom: "20px",
      }}
    >

      {/* Features Heading */}
      <div
        className="w-full text-center"
        style={{
          paddingLeft: "20px",
          paddingRight: "20px",
        }}
      >
        <p className="text-blue-600 font-semibold uppercase tracking-wider">
          FEATURES
        </p>

        <h2 className="mt-3 text-5xl font-bold text-gray-900">
          Everything You Need
        </h2>

        <p
          className="text-lg text-gray-600 leading-8 mx-auto"
          style={{
            marginTop: "16px",
            maxWidth: "900px",
          }}
        >
          Prepare smarter with AI-powered tools designed to improve your
          interview performance and technical skills.
        </p>
      </div>

      {/* Feature Cards */}
      <div
        className="grid md:grid-cols-2 lg:grid-cols-4"
        style={{
          gap: "48px",
          marginTop: "32px",
          paddingLeft: "0px",
          paddingRight: "0px",
        }}
      >
        {features.map((feature, index) => {
          const Icon = feature.icon;

          return (
            <div
              key={index}
              className="rounded-3xl border border-gray-200 flex flex-col items-center text-center hover:shadow-xl transition duration-300"
              style={{
                height: "330px",
                paddingTop: "28px",
                paddingLeft: "24px",
                paddingRight: "24px",
                paddingBottom: "20px",
              }}
            >

              {/* Icon */}
              <div
                className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center"
              >
                <Icon
                  size={28}
                  className="text-blue-600"
                />
              </div>

              {/* Title */}
              <h3
                className="text-xl font-bold text-gray-900"
                style={{
                  marginTop: "16px",
                }}
              >
                {feature.title}
              </h3>

              {/* Description */}
              <p
                className="text-gray-600 leading-7"
                style={{
                  marginTop: "10px",
                }}
              >
                {feature.description}
              </p>

              {/* Learn More */}
              <button
                className="flex items-center justify-center gap-2 font-semibold text-blue-600 hover:text-blue-700"
                style={{
                  marginTop: "18px",
                }}
              >
                Learn More
                <ArrowRight size={18} />
              </button>

            </div>
          );
        })}
      </div>

    </section>
  );
}

export default Features;