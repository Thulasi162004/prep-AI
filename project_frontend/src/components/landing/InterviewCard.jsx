import {
  Brain,
  Calendar,
  CheckCircle,
  Clock,
  Mic,
  TrendingUp,
} from "lucide-react";

function InterviewCard() {
  return (
    <div className="relative w-full flex justify-center">

      {/* Background Glow */}
      <div className="absolute -top-8 -left-8 w-56 h-56 bg-blue-200 rounded-full blur-3xl opacity-30"></div>

      {/* Main Card */}
      <div
        className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-gray-200"
        style={{
          padding: "24px",
          boxSizing: "border-box",
        }}
      >

        {/* Header */}
        <div className="flex items-center justify-between">

          <div>
            <h3 className="text-lg font-bold text-gray-900">
              AI Interview
            </h3>

            <p
              className="text-sm text-gray-500"
              style={{ marginTop: "6px" }}
            >
              Frontend Developer
            </p>
          </div>

          <div
            className="rounded-full bg-blue-100 flex items-center justify-center"
            style={{
              width: "48px",
              height: "48px",
              flexShrink: 0,
            }}
          >
            <Brain
              className="text-blue-600"
              size={24}
            />
          </div>

        </div>

        {/* Status */}
        <div
          className="flex items-center justify-between"
          style={{
            marginTop: "24px",
          }}
        >

          <div>
            <p className="text-sm text-gray-500">
              Interview Status
            </p>

            <div
              className="flex items-center gap-2"
              style={{ marginTop: "7px" }}
            >
              <CheckCircle
                className="text-green-500"
                size={18}
              />

              <span className="text-sm font-semibold text-gray-900">
                Ready to Begin
              </span>
            </div>
          </div>

          <div className="text-right">
            <p className="text-sm text-gray-500">
              Duration
            </p>

            <div
              className="flex items-center justify-end gap-2"
              style={{ marginTop: "7px" }}
            >
              <Clock
                className="text-gray-700"
                size={18}
              />

              <span className="text-sm text-gray-900">
                30 min
              </span>
            </div>
          </div>

        </div>

        {/* Skills */}
        <div style={{ marginTop: "24px" }}>

          {/* Communication */}
          <div style={{ marginBottom: "16px" }}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">
                Communication
              </span>

              <span className="text-sm font-semibold text-gray-900">
                92%
              </span>
            </div>

            <div
              className="w-full h-2 bg-gray-200 rounded-full overflow-hidden"
              style={{ marginTop: "6px" }}
            >
              <div className="w-[92%] h-full bg-blue-500 rounded-full"></div>
            </div>
          </div>

          {/* Technical */}
          <div style={{ marginBottom: "16px" }}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">
                Technical
              </span>

              <span className="text-sm font-semibold text-gray-900">
                88%
              </span>
            </div>

            <div
              className="w-full h-2 bg-gray-200 rounded-full"
              style={{ marginTop: "6px" }}
            >
              <div className="w-[88%] h-full bg-cyan-500 rounded-full"></div>
            </div>
          </div>

          {/* Confidence */}
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">
                Confidence
              </span>

              <span className="text-sm font-semibold text-gray-900">
                95%
              </span>
            </div>

            <div
              className="w-full h-2 bg-gray-200 rounded-full"
              style={{ marginTop: "6px" }}
            >
              <div className="w-[95%] h-full bg-green-500 rounded-full"></div>
            </div>
          </div>

        </div>

        {/* Bottom Cards */}
        <div
          className="grid grid-cols-3"
          style={{
            marginTop: "24px",
            gap: "12px",
          }}
        >

          <div
            className="rounded-xl bg-gray-50"
            style={{
              padding: "12px",
              minHeight: "64px",
            }}
          >
            <Mic
              size={20}
              className="text-blue-600"
            />

            <p
              className="text-xs text-gray-500"
              style={{ marginTop: "7px" }}
            >
              Voice AI
            </p>
          </div>

          <div
            className="rounded-xl bg-gray-50"
            style={{
              padding: "12px",
              minHeight: "64px",
            }}
          >
            <TrendingUp
              size={20}
              className="text-green-600"
            />

            <p
              className="text-xs text-gray-500"
              style={{ marginTop: "7px" }}
            >
              Analytics
            </p>
          </div>

          <div
            className="rounded-xl bg-gray-50"
            style={{
              padding: "12px",
              minHeight: "64px",
            }}
          >
            <Calendar
              size={20}
              className="text-purple-600"
            />

            <p
              className="text-xs text-gray-500"
              style={{ marginTop: "7px" }}
            >
              Schedule
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}

export default InterviewCard;