import Navbar from "../../components/Navbar/Navbar";
import Hero from "../../components/Hero/Hero";
import Features from "../../components/Features/Features";
import Destinations from "../../components/Destinations/Destinations";
import HowItWorks from "../../components/HowItWorks/HowItWorks";

function Landing() {
  return (
    <>
      <Navbar />
      <Hero />
      <Features />
      <Destinations />
      <HowItWorks />
    </>
  );
}

export default Landing;