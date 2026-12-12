import { Mail } from "lucide-react";

function Footer() {
  return (
    <footer className="bg-[#0f172a] text-white">

      {/* Main Footer */}
      <div
        className="w-full"
        style={{
          paddingLeft: "24px",
          paddingRight: "24px",
          paddingTop: "48px",
          paddingBottom: "32px",
        }}
      >

        {/* Footer Columns */}
        <div className="grid md:grid-cols-4 gap-10">

          {/* Brand */}
          <div>
            <h2 className="text-2xl font-bold">
              PREP.AI
            </h2>

            <p className="mt-5 text-gray-400 leading-7 max-w-md">
              AI-powered assessment platform for interview preparation,
              coding practice, and professional growth.
            </p>
          </div>

          {/* Platform */}
          <div>
            <h3 className="font-semibold mb-5">
              Platform
            </h3>

            <ul className="space-y-3 text-gray-400">
              <li>AI Interviews</li>
              <li>Coding Tests</li>
              <li>Aptitude</li>
              <li>Analytics</li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-semibold mb-5">
              Company
            </h3>

            <ul className="space-y-3 text-gray-400">
              <li>About</li>
              <li>Careers</li>
              <li>Blog</li>
              <li>Contact</li>
            </ul>
          </div>

          {/* Connect */}
          <div>
            <h3 className="font-semibold mb-5">
              Connect
            </h3>

            <div className="flex gap-5">
              <Mail
                className="cursor-pointer hover:text-red-400 transition"
                size={22}
              />
            </div>
          </div>

        </div>

        {/* Bottom Footer */}
        <div
          className="border-t border-gray-700 flex justify-between items-center flex-wrap gap-4"
          style={{
            marginTop: "32px",
            paddingTop: "20px",
          }}
        >

          {/* Copyright */}
          <p className="text-gray-400 text-sm">
            © 2026 PREP.AI. All rights reserved.
          </p>

          {/* Links */}
          <div className="flex gap-6 text-sm text-gray-400">

            <button className="hover:text-white transition">
              Privacy Policy
            </button>

            <button className="hover:text-white transition">
              Terms of Service
            </button>

          </div>

        </div>

      </div>

    </footer>
  );
}

export default Footer;