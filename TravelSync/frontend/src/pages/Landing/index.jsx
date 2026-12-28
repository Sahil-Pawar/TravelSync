import { useState, useEffect } from "react";
import Navbar from "../../components/navbar/Navbar";
import Hero from "../../components/hero/Hero";
import InteractiveRoadHighway from "../../components/common/InteractiveRoadHighway";
import AIFeaturesShowcase from "../../components/features/AIFeaturesShowcase";
import Features from "../../components/features/Features";
import Destinations from "../../components/destinations/Destinations";
import HowItWorks from "../../components/HowItWorks/HowItWorks";
import Footer from "../../components/footer/Footer";
import RoadJourneyIntro from "../../components/common/RoadJourneyIntro";

function Landing() {
  const [showIntro, setShowIntro] = useState(false);

  // Note: Full-screen HUD intro is accessible on demand via the "Road Intro" button
  const handleIntroComplete = () => {
    setShowIntro(false);
  };

  const handleReplayIntro = () => {
    setShowIntro(true);
  };

  return (
    <>
      {/* ── CINEMATIC FULL-SCREEN ROAD ANIMATION INTRO ── */}
      {showIntro && (
        <RoadJourneyIntro
          onComplete={handleIntroComplete}
          forceShow={showIntro}
        />
      )}

      {/* Main Website Structure */}
      <Navbar onReplayIntro={handleReplayIntro} />

      <main>
        <Hero onReplayIntro={handleReplayIntro} />

        {/* ── LIVE INTERACTIVE HIGHWAY SIMULATOR STRIP ── */}
        <InteractiveRoadHighway onReplayIntro={handleReplayIntro} />

        {/* ── AI FEATURES SUITE SHOWCASE ── */}
        <AIFeaturesShowcase />

        <Features />
        <Destinations />
        <HowItWorks />
      </main>

      <Footer />
    </>
  );
}

export default Landing;