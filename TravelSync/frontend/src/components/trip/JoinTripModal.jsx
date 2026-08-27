import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaUserPlus, FaTimes, FaKey } from "react-icons/fa";
import { joinTripByCode } from "../../api/tripApi";

function JoinTripModal({ isOpen, onClose, onJoined }) {
  const navigate = useNavigate();
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inviteCode.trim()) {
      setError("Please enter a valid trip invite code.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await joinTripByCode(inviteCode.trim().toUpperCase());
      if (response.data) {
        alert(`Successfully joined "${response.data.destination || "Trip"}"! 🎉`);
        onClose();
        if (onJoined) {
          onJoined(response.data);
        } else {
          navigate(`/trip/${response.data.id}`);
        }
      }
    } catch (err) {
      console.error("Join trip failed:", err);
      const msg = err.response?.data?.message || err.response?.data || "Invalid invite code or unable to join trip.";
      setError(typeof msg === "string" ? msg : "Unable to join trip. Please verify the code.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex justify-between items-center pb-2 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-lg">
              <FaUserPlus />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">Join a Trip</h2>
              <p className="text-xs text-gray-500">Enter invite code shared by your trip leader</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1 text-lg rounded-lg"
          >
            <FaTimes />
          </button>
        </div>

        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-2xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
              Trip Invite Code
            </label>
            <div className="relative">
              <FaKey className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
              <input
                type="text"
                required
                placeholder="e.g. TRIP-9A4B2C"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                className="w-full pl-11 pr-4 py-3.5 border border-gray-200 rounded-2xl text-sm font-mono uppercase font-bold tracking-wider focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <p className="text-[11px] text-gray-400 mt-1.5">
              Ask the trip organizer for their 8-character trip invite code.
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-semibold text-sm transition shadow-md shadow-indigo-500/20 disabled:opacity-50"
            >
              {loading ? "Joining..." : "Join Trip"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default JoinTripModal;
