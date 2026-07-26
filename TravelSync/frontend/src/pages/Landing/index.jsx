import Navbar from "../../components/Navbar/Navbar";

function Landing() {
  return (
    <>
      <Navbar />

      <div className="text-center mt-24">
        <h1 className="text-6xl font-bold">
          Plan Your Family Trip with Ease
        </h1>

        <p className="text-gray-600 mt-6 text-xl">
          AI-Powered Family Trip Management &
          Smart Travel Companion
        </p>

        <button className="mt-8 bg-blue-600 text-white px-8 py-4 rounded-xl">
          Get Started
        </button>
      </div>
    </>
  );
}

export default Landing;