import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import TripCard from "../../components/trip/TripCard";
import JoinTripModal from "../../components/trip/JoinTripModal";
import { getTrips } from "../../api/tripApi";
import { FaPlus, FaUserPlus, FaPlane } from "react-icons/fa";

function MyTrips() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isJoinOpen, setIsJoinOpen] = useState(false);

  useEffect(() => {
    loadTrips();
  }, []);

  const loadTrips = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getTrips();
      // Always use exactly what the database returns — never fall back to mock
      setTrips(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Failed to load trips:", err);
      if (err.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else {
        setError("Could not load trips. Please check your connection.");
      }
      setTrips([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-7xl mx-auto pb-12">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
              My Trips
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              All your planned and collaborative travel adventures.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsJoinOpen(true)}
              className="inline-flex items-center gap-2 bg-white border border-gray-200 text-gray-700 hover:bg-slate-50 px-5 py-3 rounded-xl font-semibold text-sm shadow-sm transition transform hover:-translate-y-0.5"
            >
              <FaUserPlus className="text-indigo-600" />
              <span>Join with Code</span>
            </button>

            <Link
              to="/trips/create"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold shadow-md shadow-blue-500/20 transition transform hover:-translate-y-0.5"
            >
              <FaPlus /> Create Trip
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-500 text-sm mt-3">Loading your trips...</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center bg-white rounded-3xl border border-red-100 shadow-sm">
            <p className="text-red-500 font-semibold">{error}</p>
          </div>
        ) : trips.length === 0 ? (
          /* Clean empty state — no mock data */
          <div className="py-20 text-center bg-white rounded-3xl border border-dashed border-gray-200 shadow-sm space-y-5">
            <div className="w-20 h-20 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-3xl mx-auto">
              <FaPlane />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">No trips yet</h2>
              <p className="text-gray-400 text-sm mt-1 max-w-sm mx-auto">
                Create your first trip or join an existing one with an invite code shared by your travel companions.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to="/trips/create"
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold shadow-md shadow-blue-500/20 transition"
              >
                <FaPlus /> Create Your First Trip
              </Link>
              <button
                onClick={() => setIsJoinOpen(true)}
                className="inline-flex items-center gap-2 bg-white border border-gray-200 text-gray-700 hover:bg-slate-50 px-5 py-3 rounded-xl font-semibold text-sm shadow-sm transition"
              >
                <FaUserPlus className="text-indigo-600" /> Join with Invite Code
              </button>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {trips.map((trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        )}

        <JoinTripModal
          isOpen={isJoinOpen}
          onClose={() => setIsJoinOpen(false)}
          onJoined={loadTrips}
        />
      </div>
    </DashboardLayout>
  );
}

export default MyTrips;