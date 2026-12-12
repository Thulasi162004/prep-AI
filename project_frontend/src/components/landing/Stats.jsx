import {
  Trophy,
  Users,
  Building2,
  Brain,
} from "lucide-react";

const stats = [
  {
    icon: Trophy,
    value: "95%",
    title: "Interview Success",
    subtitle: "Average improvement",
  },
  {
    icon: Users,
    value: "50K+",
    title: "Assessments",
    subtitle: "Completed worldwide",
  },
  {
    icon: Building2,
    value: "500+",
    title: "Companies",
    subtitle: "Using PREP.AI",
  },
  {
    icon: Brain,
    value: "24/7",
    title: "AI Support",
    subtitle: "Always available",
  },
];

function Stats() {
  return (
    <section
      className="max-w-7xl mx-auto px-8"
      style={{
        marginTop: "15px",
        marginBottom: "10px",
      }}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((item, index) => {
          const Icon = item.icon;

          return (
            <div
              key={index}
              className="bg-white rounded-2xl shadow-md border border-gray-200 h-[180px] flex flex-col items-center justify-center text-center px-6 hover:shadow-xl transition duration-300"
            >
              {/* Icon */}
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                <Icon
                  className="text-blue-600"
                  size={24}
                />
              </div>

              {/* Value */}
              <h2 className="mt-3 text-3xl font-bold text-gray-900">
                {item.value}
              </h2>

              {/* Title */}
              <h3 className="mt-1 font-semibold text-gray-800">
                {item.title}
              </h3>

              {/* Subtitle */}
              <p className="mt-1 text-sm text-gray-500">
                {item.subtitle}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default Stats;