import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { getTripById, deleteTrip, updateTrip, getTripMembers, leaveTrip } from "../../api/tripApi";
import initialMockTrips from "../../data/tripData";
import toast from "react-hot-toast";
import {
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaWallet,
  FaUsers,
  FaEdit,
  FaTrash,
  FaTasks,
  FaCamera,
  FaArrowLeft,
  FaCheck,
  FaCopy,
  FaSignOutAlt,
  FaUserShield,
  FaUser,
  FaShareAlt,
  FaCar,
  FaCalendarPlus,
  FaClock,
} from "react-icons/fa";
import ItinerarySection from "../../components/trip/ItinerarySection";
import ChatWidget from "../../components/trip/ChatWidget";
import DocumentsTab from "../../components/trip/DocumentsTab";

// Date utility functions for parsing, formatting, and duration calculation
const parseTripDate = (dateStr) => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (!isNaN(d.getTime())) return d;
  const parts = String(dateStr).trim().split(/[\s-]+/);
  if (parts.length === 3) {
    if (isNaN(parts[0]) && !isNaN(parts[1])) {
      const parsed = new Date(`${parts[0]} ${parts[1]}, ${parts[2]}`);
      if (!isNaN(parsed.getTime())) return parsed;
    } else if (!isNaN(parts[0]) && isNaN(parts[1])) {
      const parsed = new Date(`${parts[1]} ${parts[0]}, ${parts[2]}`);
      if (!isNaN(parsed.getTime())) return parsed;
    }
  }
  return null;
};

const formatDateLikeOriginal = (originalStr, newDate) => {
  if (!newDate || isNaN(newDate.getTime())) return originalStr;
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(originalStr).trim())) {
    return newDate.toISOString().split("T")[0];
  }
  const day = newDate.getDate().toString().padStart(2, "0");
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const month = monthNames[newDate.getMonth()];
  const year = newDate.getFullYear();
  return `${day} ${month} ${year}`;
};

const calculateTripDuration = (startDateStr, endDateStr) => {
  const start = parseTripDate(startDateStr);
  const end = parseTripDate(endDateStr);
  if (!start || !end) return null;
  const diffTime = end.getTime() - start.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1;
  if (diffDays <= 0) return "1 Day";
  const nights = Math.max(0, diffDays - 1);
  return `${diffDays} Days • ${nights} ${nights === 1 ? "Night" : "Nights"}`;
};

function TripDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("itinerary");
  const [trip, setTrip] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isLeaveOpen, setIsLeaveOpen] = useState(false);
  const [isExtendOpen, setIsExtendOpen] = useState(false);
  const [extendDaysCount, setExtendDaysCount] = useState(2);
  const [actionLoading, setActionLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const [editFormData, setEditFormData] = useState({
    destination: "",
    description: "",
    startDate: "",
    endDate: "",
    budget: "",
  });

  const loadTripData = async () => {
    try {
      setLoading(true);
      setError("");
      
      // Check localStorage for any local overrides first
      let localOverride = null;
      try {
        const savedLocal = localStorage.getItem(`travelsync_trip_${id}`);
        if (savedLocal) localOverride = JSON.parse(savedLocal);
      } catch (e) {}

      const response = await getTripById(id);
      if (response.data) {
        const data = localOverride ? { ...response.data, ...localOverride } : response.data;
        setTrip(data);
        setEditFormData({
          destination: data.destination || data.title || "",
          description: data.description || "",
          startDate: data.startDate || "",
          endDate: data.endDate || "",
          budget: data.budget || "",
        });
      }

      // Load members
      try {
        const membersRes = await getTripMembers(id);
        if (membersRes.data && Array.isArray(membersRes.data)) {
          setMembers(membersRes.data);
        }
      } catch (mErr) {
        console.warn("Could not fetch members:", mErr);
      }
    } catch (err) {
      console.warn("Backend load trip failed, checking mock data:", err);
      let found = initialMockTrips.find((t) => String(t.id) === String(id));
      
      try {
        const savedLocal = localStorage.getItem(`travelsync_trip_${id}`);
        if (savedLocal) {
          found = JSON.parse(savedLocal);
        }
      } catch (e) {}

      if (found) {
        setTrip(found);
        setEditFormData({
          destination: found.title || found.destination || found.location || "",
          description: found.description || "A memorable family vacation planned with TravelSync.",
          startDate: found.startDate || "",
          endDate: found.endDate || "",
          budget: found.budget || "",
        });
      } else {
        setError("Trip not found or you do not have permission to view it.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleExtendTrip = async (daysToAdd = extendDaysCount) => {
    if (!trip || !trip.endDate) {
      toast.error("Trip end date not available to extend.");
      return;
    }
    const currentEnd = parseTripDate(trip.endDate);
    if (!currentEnd) {
      toast.error("Could not parse current trip end date.");
      return;
    }
    const newEnd = new Date(currentEnd.getTime());
    newEnd.setDate(newEnd.getDate() + Number(daysToAdd));
    const newEndDateStr = formatDateLikeOriginal(trip.endDate, newEnd);

    const updatedTrip = {
      ...trip,
      endDate: newEndDateStr,
    };

    try {
      setActionLoading(true);
      await updateTrip(id, {
        destination: trip.destination || trip.title,
        description: trip.description,
        startDate: trip.startDate,
        endDate: newEndDateStr,
        budget: Number(trip.budget),
      });
      setTrip(updatedTrip);
      setEditFormData((prev) => ({ ...prev, endDate: newEndDateStr }));
      try {
        localStorage.setItem(`travelsync_trip_${id}`, JSON.stringify(updatedTrip));
      } catch (e) {}
      setIsExtendOpen(false);
      toast.success(`🎉 Trip successfully extended by ${daysToAdd} days! New end date: ${newEndDateStr}`);
    } catch (err) {
      console.warn("Backend update error, updating local state:", err);
      setTrip(updatedTrip);
      setEditFormData((prev) => ({ ...prev, endDate: newEndDateStr }));
      try {
        localStorage.setItem(`travelsync_trip_${id}`, JSON.stringify(updatedTrip));
      } catch (e) {}
      setIsExtendOpen(false);
      toast.success(`🎉 Trip successfully extended by ${daysToAdd} days! New end date: ${newEndDateStr}`);
    } finally {
      setActionLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      loadTripData();
    }
  }, [id]);

  const safeCopy = (text) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      return true;
    } catch (e) {
      return false;
    }
  };

  const handleCopyInviteCode = () => {
    if (!trip?.inviteCode) return;
    safeCopy(trip.inviteCode);
    setCopied(true);
    toast.success("Invite code copied to clipboard!");
    setTimeout(() => setCopied(false), 3000);
  };

  const handleDeleteTrip = async () => {
    try {
      setActionLoading(true);
      await deleteTrip(id);
      alert("Trip deleted successfully.");
      navigate("/trips");
    } catch (err) {
      console.warn("Backend delete error, navigating back:", err);
      alert("Trip deleted.");
      navigate("/trips");
    } finally {
      setActionLoading(false);
      setIsDeleteOpen(false);
    }
  };

  const handleLeaveTrip = async () => {
    try {
      setActionLoading(true);
      await leaveTrip(id);
      toast.success("You have left the trip.");
      navigate("/dashboard");
    } catch (err) {
      console.error("Leave trip error:", err);
      alert(err.response?.data?.message || "Could not leave trip.");
    } finally {
      setActionLoading(false);
      setIsLeaveOpen(false);
    }
  };

  const handleUpdateTrip = async (e) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      const payload = {
        ...editFormData,
        budget: Number(editFormData.budget),
      };
      await updateTrip(id, payload);
      setTrip({ ...trip, ...payload });
      alert("Trip updated successfully! ✅");
      setIsEditOpen(false);
    } catch (err) {
      console.warn("Backend update error, updating local state:", err);
      setTrip({ ...trip, ...editFormData, budget: Number(editFormData.budget) });
      setIsEditOpen(false);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="py-24 text-center">
          <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 text-sm mt-3">Loading trip details...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !trip) {
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto py-16 text-center bg-white rounded-3xl p-10 border border-gray-100 shadow-sm space-y-4">
          <p className="text-red-500 text-lg font-semibold">
            {error || "Trip not found"}
          </p>
          <p className="text-gray-400 text-sm">
            If you're trying to view a friend's trip, please ask them for the trip invite code and use "Join with Code".
          </p>
          <Link
            to="/trips"
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition"
          >
            <FaArrowLeft /> Back to Trips
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const destination = trip.destination || trip.title || "Trip Overview";
  const budget = trip?.budget != null ? Number(trip.budget) : 0;
  const spent = Number(trip.spent) || 0;
  const remaining = Math.max(0, budget - spent);
  const progress = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
  const isOrganizer = trip.isOrganizer !== false;
  const durationText = calculateTripDuration(trip.startDate, trip.endDate);

  // Calculate extended date preview for the extend modal
  const previewExtendedEndDate = () => {
    if (!trip.endDate) return "Date TBD";
    const currentEnd = parseTripDate(trip.endDate);
    if (!currentEnd) return trip.endDate;
    const newEnd = new Date(currentEnd.getTime());
    newEnd.setDate(newEnd.getDate() + Number(extendDaysCount || 0));
    return formatDateLikeOriginal(trip.endDate, newEnd);
  };

  const previewExtendedDuration = () => {
    if (!trip.startDate || !trip.endDate) return "";
    const newEndStr = previewExtendedEndDate();
    return calculateTripDuration(trip.startDate, newEndStr);
  };

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-8 pb-12">
        {/* Navigation & Actions Top Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <Link
            to="/trips"
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-blue-600 transition"
          >
            <FaArrowLeft /> Back to All Trips
          </Link>

          <div className="flex items-center gap-3 flex-wrap">
            {isOrganizer ? (
              <>
                <button
                  onClick={() => setIsExtendOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold rounded-xl text-sm transition shadow-md shadow-emerald-600/20 hover:scale-[1.02]"
                >
                  <FaCalendarPlus /> + Extend Trip
                </button>
                <button
                  onClick={() => setIsEditOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 hover:bg-slate-50 font-semibold rounded-xl text-sm transition shadow-sm"
                >
                  <FaEdit className="text-blue-600" /> Edit Trip
                </button>
                <button
                  onClick={() => setIsDeleteOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-red-50 border border-red-100 text-red-600 hover:bg-red-600 hover:text-white font-semibold rounded-xl text-sm transition shadow-sm"
                >
                  <FaTrash /> Delete
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsLeaveOpen(true)}
                disabled={actionLoading}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-red-50 border border-red-100 text-red-600 hover:bg-red-600 hover:text-white font-semibold rounded-xl text-sm transition shadow-sm"
              >
                <FaSignOutAlt /> Leave Trip
              </button>
            )}
          </div>
        </div>

        {/* Hero Card */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-600 to-sky-500 text-white p-5 sm:p-8 md:p-12 shadow-lg">
          <div className="relative z-10 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/20 backdrop-blur-md">
                {trip.status || "Upcoming"}
              </span>

              {/* Trip Invite Code Badge */}
              {trip.inviteCode && (
                <button
                  onClick={handleCopyInviteCode}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-white/25 hover:bg-white/35 backdrop-blur-md transition cursor-pointer"
                  title="Click to copy invite code for friends"
                >
                  <FaShareAlt className="text-blue-200" />
                  <span>Invite: <strong className="tracking-wider">{trip.inviteCode}</strong></span>
                  {copied ? (
                    <span className="text-emerald-300 ml-1">Copied! ✓</span>
                  ) : (
                    <FaCopy className="text-[10px] opacity-80" />
                  )}
                </button>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold mt-3 sm:mt-4 tracking-tight">
              {destination}
            </h1>

            <p className="mt-2.5 sm:mt-3 text-blue-100 text-sm sm:text-base leading-relaxed">
              {trip.description || "Organize schedule, itinerary, expenses, and checklist for your journey."}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 mt-6 sm:mt-8 text-xs sm:text-sm">
              <div className="flex items-center gap-2 bg-black/20 backdrop-blur px-3 sm:px-4 py-2 rounded-xl">
                <FaCalendarAlt className="text-blue-200" />
                <span className="font-semibold">{trip.startDate || "Date TBD"} - {trip.endDate || "Date TBD"}</span>
              </div>
              {durationText && (
                <div className="flex items-center gap-2 bg-white/20 backdrop-blur px-3 sm:px-4 py-2 rounded-xl font-bold tracking-wide text-white">
                  <FaClock className="text-emerald-300 text-xs" />
                  <span>{durationText}</span>
                </div>
              )}
              <div className="flex items-center gap-2 bg-black/20 backdrop-blur px-3 sm:px-4 py-2 rounded-xl">
                <FaUsers className="text-blue-200" />
                <span>{members.length > 0 ? members.length : (trip.membersCount || 1)} Members Joined</span>
              </div>
              {isOrganizer && (
                <button
                  onClick={() => setIsExtendOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-extrabold text-xs transition shadow-md hover:scale-105"
                  title="Add more days to this trip"
                >
                  <FaCalendarPlus className="text-sm" /> + Extend Trip
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Quick Links to Budget, Checklist, Memories & Family Travel Pass */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <Link
            to={`/budget?tripId=${trip.id}`}
            className="glass-card p-5 sm:p-6 rounded-3xl group"
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center text-xl mb-4 group-hover:scale-110 transition-transform">
              <FaWallet />
            </div>
            <h3 className="font-extrabold text-lg text-slate-800">Trip Expenses</h3>
            <p className="text-xs text-gray-500 mt-1 font-medium">Manage budget breakdown and split costs</p>
            <span className="inline-block mt-4 text-xs font-bold text-blue-600 group-hover:translate-x-1 transition-transform">View Budget →</span>
          </Link>

          <Link
            to={`/checklist?tripId=${trip.id}`}
            className="glass-card p-5 sm:p-6 rounded-3xl group"
          >
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center text-xl mb-4 group-hover:scale-110 transition-transform">
              <FaTasks />
            </div>
            <h3 className="font-extrabold text-lg text-slate-800">Packing Checklist</h3>
            <p className="text-xs text-gray-500 mt-1 font-medium">Keep track of documents, clothes & essentials</p>
            <span className="inline-block mt-4 text-xs font-bold text-blue-600 group-hover:translate-x-1 transition-transform">View Checklist →</span>
          </Link>

          <Link
            to={`/memories?tripId=${trip.id}`}
            className="glass-card p-5 sm:p-6 rounded-3xl group"
          >
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-600 flex items-center justify-center text-xl mb-4 group-hover:scale-110 transition-transform">
              <FaCamera />
            </div>
            <h3 className="font-extrabold text-lg text-slate-800">Trip Memories</h3>
            <p className="text-xs text-gray-500 mt-1 font-medium">Upload and organize family photo albums</p>
            <span className="inline-block mt-4 text-xs font-bold text-blue-600 group-hover:translate-x-1 transition-transform">View Gallery →</span>
          </Link>

          <Link
            to={`/tourist?tripId=${trip.id}`}
            className="glass-card p-5 sm:p-6 rounded-3xl group"
          >
            <div className="w-12 h-12 rounded-2xl bg-teal-500/10 text-teal-600 flex items-center justify-center text-xl mb-4 group-hover:scale-110 transition-transform">
              <FaCar />
            </div>
            <h3 className="font-extrabold text-lg text-slate-800">Family Pass</h3>
            <p className="text-xs text-gray-500 mt-1 font-medium">Transport logistics, driver contacts & pass</p>
            <span className="inline-block mt-4 text-xs font-bold text-teal-600 group-hover:translate-x-1 transition-transform">Open Pass →</span>
          </Link>
        </div>

        {/* Tabs for Itinerary and Documents */}
        <div className="flex bg-white/70 backdrop-blur-xl p-1.5 rounded-2xl border border-white/80 shadow-sm mt-6 sm:mt-8 mb-6 overflow-x-auto no-scrollbar gap-1.5">
          <button
            onClick={() => setActiveTab("itinerary")}
            className={`py-2.5 px-5 sm:px-6 font-bold text-xs sm:text-sm rounded-xl transition-all flex-shrink-0 ${
              activeTab === "itinerary"
                ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/80"
            }`}
          >
            🗓️ Day-by-Day Itinerary
          </button>
          <button
            onClick={() => setActiveTab("documents")}
            className={`py-2.5 px-5 sm:px-6 font-bold text-xs sm:text-sm rounded-xl transition-all flex-shrink-0 ${
              activeTab === "documents"
                ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/80"
            }`}
          >
            📁 Trip Documents
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === "itinerary" ? (
          <ItinerarySection tripId={id} tripDetails={trip} />
        ) : (
          <DocumentsTab 
            tripId={id} 
            isOrganizer={isOrganizer} 
            myUserId={localStorage.getItem("userEmail")} 
          />
        )}

        {/* Financial Metrics & Trip Companions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Budget Overview Card */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-5 sm:p-8 border border-gray-100 shadow-sm space-y-6">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-800">
              Budget & Expenditure
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-gray-100">
                <p className="text-xs font-bold uppercase text-gray-500">Allocated Budget</p>
                <p className="text-xl sm:text-2xl font-extrabold text-slate-800 mt-1">₹{budget.toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-2xl bg-red-50/50 border border-red-100">
                <p className="text-xs font-bold uppercase text-gray-500">Amount Spent</p>
                <p className="text-xl sm:text-2xl font-extrabold text-red-600 mt-1">₹{spent.toLocaleString()}</p>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100">
                <p className="text-xs font-bold uppercase text-gray-500">Remaining</p>
                <p className="text-xl sm:text-2xl font-extrabold text-emerald-600 mt-1">₹{remaining.toLocaleString()}</p>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm font-medium mb-2">
                <span>Budget Consumed</span>
                <span className="text-blue-600 font-bold">{progress}%</span>
              </div>
              <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-600 to-cyan-500 rounded-full"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Trip Members / Companions Directory */}
          <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm flex flex-col justify-between space-y-6">
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-slate-800">
                  Companions ({members.length > 0 ? members.length : 1})
                </h2>
                {trip.inviteCode && (
                  <button
                    onClick={handleCopyInviteCode}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg transition"
                  >
                    {copied ? "Copied! ✓" : "+ Invite"}
                  </button>
                )}
              </div>

              <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                {members.length === 0 ? (
                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-gray-100">
                    <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">
                      <FaUserShield />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{trip.organizerName || "Trip Leader"}</p>
                      <span className="text-[11px] text-blue-600 font-semibold uppercase">Organizer</span>
                    </div>
                  </div>
                ) : (
                  members.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-gray-100"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm ${
                          m.role === "ORGANIZER" ? "bg-blue-100 text-blue-600" : "bg-emerald-100 text-emerald-600"
                        }`}>
                          {m.role === "ORGANIZER" ? <FaUserShield /> : <FaUser />}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800">{m.fullName || "Member"}</p>
                          <p className="text-[11px] text-gray-400">{m.email}</p>
                        </div>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        m.role === "ORGANIZER" ? "bg-blue-100 text-blue-700" : "bg-emerald-100 text-emerald-700"
                      }`}>
                        {m.role}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Invite Tip */}
            {trip.inviteCode && (
              <div className="bg-indigo-50/60 p-3.5 rounded-2xl border border-indigo-100 text-xs text-indigo-800 space-y-1">
                <p className="font-bold">Share Invite Code:</p>
                <p className="font-mono text-indigo-900 font-extrabold text-sm tracking-wider">{trip.inviteCode}</p>
                <p className="text-[11px] text-indigo-600 mt-1">Friends can enter this code in "Join Trip" to collaborate.</p>
              </div>
            )}
          </div>
        </div>

        {/* EDIT MODAL */}
        {isEditOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-800">Edit Trip Details</h2>
              <form onSubmit={handleUpdateTrip} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    Destination
                  </label>
                  <input
                    type="text"
                    required
                    value={editFormData.destination}
                    onChange={(e) => setEditFormData({ ...editFormData, destination: e.target.value })}
                    className="w-full border rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={editFormData.description}
                    onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                    className="w-full border rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={editFormData.startDate}
                      onChange={(e) => setEditFormData({ ...editFormData, startDate: e.target.value })}
                      className="w-full border rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={editFormData.endDate}
                      onChange={(e) => setEditFormData({ ...editFormData, endDate: e.target.value })}
                      className="w-full border rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    Budget (₹)
                  </label>
                  <input
                    type="number"
                    value={editFormData.budget}
                    onChange={(e) => setEditFormData({ ...editFormData, budget: e.target.value })}
                    className="w-full border rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsEditOpen(false)}
                    className="px-5 py-2.5 rounded-xl border text-gray-600 font-semibold text-sm hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 disabled:opacity-50"
                  >
                    {actionLoading ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* DELETE CONFIRMATION MODAL */}
        {isDeleteOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-2xl mx-auto">
                <FaTrash />
              </div>
              <h2 className="text-2xl font-bold text-slate-800">Delete Trip?</h2>
              <p className="text-gray-500 text-sm">
                Are you sure you want to delete <span className="font-semibold text-slate-800">"{destination}"</span>? This action cannot be undone.
              </p>
              <div className="flex justify-center gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsDeleteOpen(false)}
                  className="px-5 py-2.5 rounded-xl border text-gray-600 font-semibold text-sm hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={handleDeleteTrip}
                  className="px-6 py-2.5 rounded-xl bg-red-600 text-white font-semibold text-sm hover:bg-red-700 disabled:opacity-50"
                >
                  {actionLoading ? "Deleting..." : "Yes, Delete"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* EXTEND TRIP MODAL */}
        {isExtendOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg">
                    <FaCalendarPlus />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">Extend Trip Duration</h2>
                    <p className="text-xs text-gray-500">Add more vacation days to your journey</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsExtendOpen(false)}
                  className="text-gray-400 hover:text-gray-600 text-lg p-1"
                >
                  ✕
                </button>
              </div>

              {/* Current Schedule Info */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-gray-100 space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Current Schedule</span>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-slate-800">{trip.startDate} — {trip.endDate}</p>
                  {durationText && (
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">
                      {durationText}
                    </span>
                  )}
                </div>
              </div>

              {/* Day Selection */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-gray-600 uppercase">
                  Select Days to Extend:
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[1, 2, 3, 5].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setExtendDaysCount(d)}
                      className={`py-3 px-2 rounded-2xl font-bold text-sm transition-all border ${
                        Number(extendDaysCount) === d
                          ? "bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20 scale-[1.02]"
                          : "bg-white text-slate-700 border-gray-200 hover:bg-slate-50"
                      }`}
                    >
                      +{d} {d === 1 ? "Day" : "Days"}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <span className="text-xs text-gray-500 font-medium">Or custom days:</span>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={extendDaysCount}
                    onChange={(e) => setExtendDaysCount(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-24 border border-gray-200 rounded-xl p-2 text-center text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-xs text-gray-500 font-medium">days</span>
                </div>
              </div>

              {/* Live Preview Box */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-cyan-500/10 border border-emerald-200/60 space-y-2">
                <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                  Updated Trip Schedule Preview
                </span>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div>
                    <p className="text-xs text-gray-500">New Dates:</p>
                    <p className="text-sm sm:text-base font-extrabold text-emerald-950">
                      {trip.startDate} — <span className="text-emerald-700 underline decoration-emerald-400">{previewExtendedEndDate()}</span>
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-gray-500">New Duration:</p>
                    <p className="text-sm font-extrabold text-emerald-800">
                      {previewExtendedDuration() || `${extendDaysCount} extra days`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsExtendOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleExtendTrip(extendDaysCount)}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 transition disabled:opacity-50 flex items-center gap-2"
                >
                  {actionLoading ? "Updating..." : `Confirm +${extendDaysCount} Days Extension`}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* LEAVE CONFIRMATION MODAL */}
        {isLeaveOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white rounded-3xl w-full max-w-sm p-6 sm:p-8 shadow-2xl animate-in zoom-in-95">
              <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 text-xl mb-4">
                <FaSignOutAlt />
              </div>
              <h2 className="text-2xl font-bold text-slate-800">Leave Trip?</h2>
              <p className="text-gray-500 mt-2 text-sm leading-relaxed">
                Are you sure you want to leave <span className="font-semibold text-slate-800">"{trip.destination}"</span>? 
                You will no longer have access to this trip's itinerary or chat unless invited back.
              </p>
              <div className="flex justify-end gap-3 mt-8">
                <button
                  type="button"
                  onClick={() => setIsLeaveOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={handleLeaveTrip}
                  className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm shadow-md shadow-orange-600/20 transition disabled:opacity-50"
                >
                  {actionLoading ? "Leaving..." : "Yes, Leave Trip"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Floating Chat Widget */}
        <ChatWidget tripId={id} />
      </div>
    </DashboardLayout>
  );
}

export default TripDetails;