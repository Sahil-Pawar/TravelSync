function Hero() {
  return (
    <section className="max-w-7xl mx-auto px-6 py-20">
      <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-16">

        {/* Left Section */}
        <div>
          <p className="text-blue-600 font-semibold uppercase tracking-widest">
            Smart Family Travel
          </p>

          <h1 className="text-6xl font-extrabold mt-4 leading-tight">
            Plan Every
            <br />
            Journey
            <span className="text-blue-600"> Together</span>
          </h1>

          <p className="mt-6 text-lg text-gray-600 leading-8">
            TravelSync helps families organize trips, manage expenses,
            discover nearby attractions, and keep every travel memory
            in one place.
          </p>

          <div className="flex gap-4 mt-10">
            <button className="bg-blue-600 text-white px-8 py-4 rounded-xl hover:bg-blue-700 transition">
              Get Started
            </button>

            <button className="border border-blue-600 text-blue-600 px-8 py-4 rounded-xl hover:bg-blue-50 transition">
              Explore Trips
            </button>
          </div>

          {/* Stats */}
          <div className="flex gap-12 mt-14">
            <div>
              <h2 className="text-3xl font-bold text-blue-600">10K+</h2>
              <p className="text-gray-500">Trips Planned</p>
            </div>

            <div>
              <h2 className="text-3xl font-bold text-blue-600">500+</h2>
              <p className="text-gray-500">Destinations</p>
            </div>

            <div>
              <h2 className="text-3xl font-bold text-blue-600">95%</h2>
              <p className="text-gray-500">Happy Families</p>
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex justify-center">
          <img
            src="https://placehold.co/600x500?text=TravelSync+Hero"
            alt="Travel illustration"
            className="w-full max-w-lg"
          />
        </div>

      </div>
    </section>
  );
}

export default Hero;