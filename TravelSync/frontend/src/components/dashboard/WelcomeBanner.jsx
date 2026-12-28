import { Link } from "react-router-dom";
import { FaPlaneDeparture, FaCalendarAlt, FaPlus, FaCompass } from "react-icons/fa";

function WelcomeBanner({ completedCount = 0, upcomingCount = 0 }) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-500 text-white p-8 lg:p-10 shadow-lg shadow-blue-500/10">
      {/* Background Decoration */}
      <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-white/10 pointer-events-none"></div>
      <div className="absolute -bottom-24 left-20 w-72 h-72 rounded-full bg-white/5 pointer-events-none"></div>

      <div className="relative z-10 flex flex-col lg:flex-row justify-between items-center gap-8">
        {/* Left */}
        <div>
          <p className="uppercase tracking-widest text-blue-100 text-xs font-semibold">
            Family Travel Platform
          </p>

          <h1 className="text-4xl lg:text-5xl font-extrabold mt-2 leading-tight">
            Ready for your
            <br />
            next adventure? ✈️
          </h1>

          <p className="mt-4 text-blue-100 max-w-xl leading-relaxed text-sm md:text-base">
            Organize itineraries, track shared expenses, checklist essentials,
            and preserve travel memories with your companions all in one place.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 mt-7">
            <Link
              to="/trips/create"
              className="inline-flex items-center gap-2.5 bg-white text-blue-600 px-6 py-3 rounded-xl font-bold hover:bg-blue-50 shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 text-sm"
            >
              <FaPlus /> Create New Trip
            </Link>
            <Link
              to="/ai-planner"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-900 px-5 py-3 rounded-xl font-black shadow-md transition-all transform hover:-translate-y-0.5 text-sm"
            >
              <FaCompass /> Smart Planner
            </Link>
            <Link
              to="/trips"
              className="inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur text-white px-5 py-3 rounded-xl font-semibold transition text-sm"
            >
              Explore Trips
            </Link>
          </div>
        </div>

        {/* Right */}
        <div className="grid grid-cols-2 gap-4 w-full lg:w-auto">
          <div className="bg-white/15 backdrop-blur-md border border-white/20 rounded-2xl p-6 text-center">
            <FaPlaneDeparture className="text-3xl mx-auto mb-3 text-blue-100" />
            <h2 className="text-3xl font-extrabold">{completedCount}</h2>
            <p className="text-blue-100 text-xs mt-1 font-medium">
              Trips Completed
            </p>
          </div>

          <div className="bg-white/15 backdrop-blur-md border border-white/20 rounded-2xl p-6 text-center">
            <FaCalendarAlt className="text-3xl mx-auto mb-3 text-blue-100" />
            <h2 className="text-3xl font-extrabold">{upcomingCount}</h2>
            <p className="text-blue-100 text-xs mt-1 font-medium">
              Upcoming Trips
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default WelcomeBanner;