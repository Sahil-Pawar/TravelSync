import { Link } from "react-router-dom";
import { FaCalendarAlt, FaUsers, FaPlus, FaPlane } from "react-icons/fa";

function UpcomingTrips({ trips = [] }) {
  const upcomingList = trips
    .filter((t) => (t.status || "Upcoming").toLowerCase() !== "completed" && (t.status || "Upcoming").toLowerCase() !== "cancelled")
    .slice(0, 4);

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 h-full flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-slate-800">
            Upcoming Trips
          </h2>
          <Link to="/trips" className="text-xs text-blue-600 font-semibold hover:underline">
            View all ({trips.length})
          </Link>
        </div>

        {upcomingList.length === 0 ? (
          <div className="text-center py-8 px-4 border border-dashed border-gray-200 rounded-2xl bg-slate-50/50 space-y-3">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-lg mx-auto">
              <FaPlane />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-700">No upcoming trips</p>
              <p className="text-xs text-gray-400 mt-0.5">Plan your next adventure or join with a code.</p>
            </div>
            <div className="flex justify-center gap-2 pt-1">
              <Link
                to="/trips/create"
                className="inline-flex items-center gap-1.5 bg-blue-600 text-white text-xs font-semibold px-4 py-2 rounded-xl hover:bg-blue-700 transition"
              >
                <FaPlus className="text-[10px]" /> Create Trip
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {upcomingList.map((trip) => (
              <Link
                key={trip.id}
                to={`/trip/${trip.id}`}
                className="block border border-gray-100 rounded-2xl p-3.5 hover:border-blue-300 hover:shadow-sm transition bg-slate-50/50"
              >
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold text-slate-800 text-sm">
                    {trip.destination || trip.title || "Trip Overview"}
                  </h3>
                  <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full uppercase">
                    {trip.status || "Upcoming"}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-2">
                  <span className="flex items-center gap-1">
                    <FaCalendarAlt className="text-blue-500 text-[10px]" />
                    {trip.startDate ? `${trip.startDate}` : "Date TBD"}
                  </span>
                  <span className="flex items-center gap-1">
                    <FaUsers className="text-indigo-500 text-[10px]" />
                    {trip.membersCount || 1} Member{trip.membersCount > 1 ? "s" : ""}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default UpcomingTrips;