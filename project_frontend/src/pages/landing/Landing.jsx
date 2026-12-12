import Navbar from "../../components/landing/Navbar";
import Hero from "../../components/landing/Hero";
import Stats from "../../components/landing/Stats";
import Features from "../../components/landing/Features";
import CTA from "../../components/landing/CTA";
import Footer from "../../components/landing/Footer";

function Landing() {
  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar />

      <main className="space-y-16 lg:space-y-24">
        <Hero />
        <Stats />
        <Features />
        <CTA />
      </main>

      <Footer />
    </div>
  );
}

export default Landing;