import Navbar from "../../components/navbar/Navbar";
import Hero from "../../components/hero/Hero";
import Features from "../../components/features/Features";
import Destinations from "../../components/destinations/Destinations";
import HowItWorks from "../../components/howItWorks/HowItWorks";
import Footer from "../../components/footer/Footer";

function Landing() {
  return (
    <>
      <Navbar />

      <main>
        <Hero />
        <Features />
        <Destinations />
        <HowItWorks />
      </main>

      <Footer />
    </>
  );
}

export default Landing;