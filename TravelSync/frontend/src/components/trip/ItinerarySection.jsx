import { useState, useEffect, useRef } from "react";
import LocationPicker from "./LocationPicker";
import LiveTracker from "./LiveTracker";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { getDefaultActivitiesByTrip } from "../../data/itineraryData";
import L from "leaflet";
import { Client } from "@stomp/stompjs";
import toast from "react-hot-toast";
import {
  FaPlus,
  FaCalendarDay,
  FaClock,
  FaMapMarkerAlt,
  FaEdit,
  FaTrash,
  FaCheckCircle,
  FaRegCircle,
  FaUtensils,
  FaLandmark,
  FaCar,
  FaHotel,
  FaHiking,
  FaSpa,
  FaShoppingBag,
  FaRupeeSign,
  FaStickyNote,
  FaMap,
  FaListUl,
  FaCheck,
} from "react-icons/fa";

// Custom Leaflet DivIcon Generator for Visited vs Pending Spots
const createCustomMarkerIcon = (item) => {
  if (item.completed) {
    return L.divIcon({
      className: "custom-visited-marker",
      html: `
        <div style="
          background: linear-gradient(135deg, #10b981, #047857);
          color: white;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 3px solid white;
          box-shadow: 0 4px 14px rgba(16, 185, 129, 0.6);
          font-weight: 900;
          font-size: 16px;
          cursor: pointer;
        ">
          ✓
        </div>
      `,
      iconSize: [38, 38],
      iconAnchor: [19, 19],
      popupAnchor: [0, -19],
    });
  }

  return L.divIcon({
    className: "custom-pending-marker",
    html: `
      <div style="
        background: linear-gradient(135deg, #3b82f6, #1d4ed8);
        color: white;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 3px solid white;
        box-shadow: 0 4px 12px rgba(37, 99, 235, 0.4);
        font-weight: 800;
        font-size: 12px;
        cursor: pointer;
      ">
        D${item.dayNumber || 1}
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18],
  });
};
import {
  getTripItinerary,
  addItineraryItem,
  updateItineraryItem,
  toggleItineraryItem,
  deleteItineraryItem,
} from "../../api/itineraryApi";
import expenseApi from "../../api/expenseApi";
import { useNotifications } from "../../context/NotificationContext";

const CATEGORY_CONFIG = {
  Sightseeing: {
    icon: <FaLandmark className="text-amber-500" />,
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    bgLight: "from-amber-500/10 to-orange-500/5",
  },
  Food: {
    icon: <FaUtensils className="text-rose-500" />,
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    bgLight: "from-rose-500/10 to-pink-500/5",
  },
  Transport: {
    icon: <FaCar className="text-blue-500" />,
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    bgLight: "from-blue-500/10 to-cyan-500/5",
  },
  Hotel: {
    icon: <FaHotel className="text-indigo-500" />,
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    bgLight: "from-indigo-500/10 to-purple-500/5",
  },
  Activity: {
    icon: <FaHiking className="text-emerald-500" />,
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    bgLight: "from-emerald-500/10 to-teal-500/5",
  },
  Relaxation: {
    icon: <FaSpa className="text-purple-500" />,
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
    bgLight: "from-purple-500/10 to-indigo-500/5",
  },
  Shopping: {
    icon: <FaShoppingBag className="text-pink-500" />,
    badgeClass: "bg-pink-50 text-pink-700 border-pink-200",
    bgLight: "from-pink-500/10 to-rose-500/5",
  },
};

function ItinerarySection({ tripId, tripDetails }) {
  const { addNotification } = useNotifications();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [viewMode, setViewMode] = useState("List"); // "List" or "Map"
  const [isTracking, setIsTracking] = useState(false);
  const [autoAddToExpenses, setAutoAddToExpenses] = useState(true);

  const [formData, setFormData] = useState({
    dayNumber: 1,
    time: "09:00 AM",
    title: "",
    category: "Sightseeing",
    location: "",
    latitude: null,
    longitude: null,
    cost: "",
    notes: "",
  });

  const sortActivities = (list) => {
    return [...list].sort((a, b) => {
      const dayDiff = (Number(a.dayNumber) || 1) - (Number(b.dayNumber) || 1);
      if (dayDiff !== 0) return dayDiff;
      return String(a.time || "").localeCompare(String(b.time || ""));
    });
  };

  const fetchItinerary = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const res = await getTripItinerary(tripId);
      if (Array.isArray(res.data)) {
        const sorted = sortActivities(res.data);
        setActivities(sorted);
        localStorage.setItem(`trip_${tripId}_activities`, JSON.stringify(sorted));
      }
    } catch (err) {
      console.warn("Backend itinerary fetch failed:", err);
      if (!silent) {
        const local = localStorage.getItem(`trip_${tripId}_activities`);
        setActivities(local ? JSON.parse(local) : []);
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    if (tripId) {
      fetchItinerary();
    }
  }, [tripId]);

  // Real-time synchronization for all members viewing this trip
  useEffect(() => {
    if (!tripId) return;

    const token = localStorage.getItem("token");
    const wsUrl = import.meta.env.VITE_WS_URL
      ? (import.meta.env.VITE_WS_URL.startsWith("http")
          ? import.meta.env.VITE_WS_URL.replace(/^http/, "ws")
          : import.meta.env.VITE_WS_URL)
      : "ws://localhost:8080/ws";

    const stompClient = new Client({
      brokerURL: wsUrl,
      connectHeaders: {
        Authorization: token ? `Bearer ${token}` : "",
      },
      reconnectDelay: 3000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    stompClient.onConnect = () => {
      // Catch up with latest DB state whenever WebSocket connects / reconnects
      fetchItinerary(true);

      stompClient.subscribe(`/topic/trip/${tripId}/itinerary`, (message) => {
        try {
          const item = JSON.parse(message.body);
          if (item.title === "DELETED") {
            setActivities((prev) => {
              const next = prev.filter((a) => String(a.id) !== String(item.id));
              localStorage.setItem(`trip_${tripId}_activities`, JSON.stringify(next));
              return next;
            });
          } else {
            setActivities((prev) => {
              const exists = prev.some((a) => String(a.id) === String(item.id));
              const next = exists
                ? prev.map((a) => (String(a.id) === String(item.id) ? item : a))
                : [...prev, item];
              const sorted = sortActivities(next);
              localStorage.setItem(`trip_${tripId}_activities`, JSON.stringify(sorted));
              return sorted;
            });
          }
        } catch (e) {
          console.error("Error parsing itinerary WebSocket update:", e);
        }
      });
    };

    stompClient.activate();

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        fetchItinerary(true);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      if (stompClient.active) {
        stompClient.deactivate();
      }
    };
  }, [tripId]);

  // Determine available day numbers (at least 1 to 3, plus any max day in items)
  const maxDay = Math.max(3, ...activities.map((a) => a.dayNumber || 1));
  const dayNumbers = Array.from({ length: maxDay }, (_, i) => i + 1);

  const filteredActivities =
    selectedDay === "All"
      ? activities
      : activities.filter((a) => a.dayNumber === Number(selectedDay));

  const totalActivities = activities.length;
  const completedActivities = activities.filter((a) => a.completed).length;
  const totalEstimatedCost = activities.reduce((sum, a) => sum + (Number(a.cost) || 0), 0);

  const handleToggle = async (item) => {
    const previous = item.completed;
    const updatedStatus = !item.completed;
    // Optimistic UI update
    setActivities((prev) =>
      prev.map((a) => (String(a.id) === String(item.id) ? { ...a, completed: updatedStatus } : a))
    );

    try {
      const res = await toggleItineraryItem(item.id);
      if (res.data) {
        setActivities((prev) => {
          const next = prev.map((a) => (String(a.id) === String(item.id) ? res.data : a));
          localStorage.setItem(`trip_${tripId}_activities`, JSON.stringify(next));
          return next;
        });
      }
    } catch (err) {
      console.error("Toggle error on backend:", err);
      // Revert optimistic toggle if backend failed
      setActivities((prev) =>
        prev.map((a) => (String(a.id) === String(item.id) ? { ...a, completed: previous } : a))
      );
      toast.error(err.response?.data?.message || "Could not sync status change. Please try again.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this activity from your itinerary?")) return;

    const prevSnapshot = activities;
    setActivities((prev) => prev.filter((a) => String(a.id) !== String(id)));
    try {
      await deleteItineraryItem(id);
      setActivities((prev) => {
        const next = prev.filter((a) => String(a.id) !== String(id));
        localStorage.setItem(`trip_${tripId}_activities`, JSON.stringify(next));
        return next;
      });
      toast.success("Activity removed from itinerary.");
    } catch (err) {
      console.error("Delete error on backend:", err);
      setActivities(prevSnapshot);
      toast.error(err.response?.data?.message || "Could not delete activity. Please try again.");
    }
  };

  const openAddModal = (day = 1) => {
    setEditingItem(null);
    setFormData({
      dayNumber: selectedDay === "All" ? day : Number(selectedDay),
      time: "10:00 AM",
      title: "",
      category: "Sightseeing",
      location: "",
      latitude: null,
      longitude: null,
      cost: "",
      notes: "",
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      dayNumber: item.dayNumber || 1,
      time: item.time || "",
      title: item.title || "",
      category: item.category || "Activity",
      location: item.location || "",
      latitude: item.latitude || null,
      longitude: item.longitude || null,
      cost: item.cost !== undefined && item.cost !== null ? String(item.cost) : "",
      notes: item.notes || "",
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    const costNum = formData.cost ? Number(formData.cost) : 0;
    const payload = {
      dayNumber: Number(formData.dayNumber),
      time: formData.time.trim(),
      title: formData.title.trim(),
      category: formData.category,
      location: formData.location.trim(),
      latitude: formData.latitude,
      longitude: formData.longitude,
      cost: costNum,
      notes: formData.notes.trim(),
      completed: editingItem ? editingItem.completed : false,
    };

    setSubmitting(true);
    try {
      if (editingItem) {
        const res = await updateItineraryItem(editingItem.id, payload);
        const updatedObj = res.data;
        if (updatedObj) {
          setActivities((prev) => {
            const next = sortActivities(
              prev.map((a) => (String(a.id) === String(updatedObj.id) ? updatedObj : a))
            );
            localStorage.setItem(`trip_${tripId}_activities`, JSON.stringify(next));
            return next;
          });
        }
      } else {
        const res = await addItineraryItem(tripId, payload);
        const newObj = res.data;
        if (newObj) {
          setActivities((prev) => {
            const exists = prev.some((a) => String(a.id) === String(newObj.id));
            const next = sortActivities(
              exists
                ? prev.map((a) => (String(a.id) === String(newObj.id) ? newObj : a))
                : [...prev, newObj]
            );
            localStorage.setItem(`trip_${tripId}_activities`, JSON.stringify(next));
            return next;
          });
        }
      }

      // Auto-bill to Group Expenses & Splitwise if cost > 0
      if (costNum > 0 && autoAddToExpenses) {
        const payer = localStorage.getItem("userName") || localStorage.getItem("userEmail")?.split("@")[0] || "Trip Leader";
        const categoryMap = {
          Sightseeing: "Activities",
          Activity: "Activities",
          Food: "Food",
          Transport: "Transport",
          Hotel: "Stay",
          Relaxation: "Activities",
          Shopping: "Shopping",
        };

        const expensePayload = {
          tripId: Number(tripId),
          title: payload.title,
          category: categoryMap[payload.category] || "Activities",
          amount: costNum,
          date: new Date().toISOString().split("T")[0],
          paidBy: payer,
        };

        try {
          await expenseApi.addExpense(expensePayload);
        } catch (expErr) {
          console.warn("Backend expense sync fallback:", expErr);
          const saved = JSON.parse(localStorage.getItem(`travelsync_expenses_${tripId}`) || "[]");
          localStorage.setItem(
            `travelsync_expenses_${tripId}`,
            JSON.stringify([{ ...expensePayload, id: Date.now() }, ...saved])
          );
        }

        // Broadcast to Budget & Splitwise page
        try {
          const channel = new BroadcastChannel("travelsync_expenses_channel");
          channel.postMessage({ type: "EXPENSE_SYNC", tripId: String(tripId) });
          channel.close();
        } catch (chErr) {}

        // Broadcast instant notification to members
        addNotification({
          title: "Itinerary Booking Paid by Leader",
          message: `🎫 "${payload.title}" (₹${costNum.toLocaleString()}) booked & paid upfront by ${payer}. Added to Splitwise!`,
          icon: "💳",
        });

        toast.success(`Itinerary saved & ₹${costNum.toLocaleString()} auto-split with members! 💳`);
      } else {
        toast.success(editingItem ? "Activity updated!" : "Activity added to itinerary! 📍");
      }

      setIsModalOpen(false);
    } catch (err) {
      console.error("Backend itinerary save error:", err);
      toast.error(
        err.response?.data?.message ||
          "Could not save itinerary change to the server. Changes were not shared."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Metrics Bar */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg">
                <FaCalendarDay />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-800">
                  Day-by-Day Itinerary
                </h2>
                <p className="text-gray-500 text-xs sm:text-sm mt-0.5">
                  Plan daily activities, schedule time slots, and track tour progress.
                </p>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => openAddModal()}
              className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-5 py-3 rounded-2xl font-semibold text-sm shadow-md shadow-blue-500/20 transition-all hover:scale-[1.02]"
            >
              <FaPlus className="text-xs" /> Add Activity
            </button>
          </div>
        </div>

        {/* Quick Highlights Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-100">
          <div className="bg-slate-50 rounded-2xl p-4 border border-gray-100">
            <span className="text-xs font-semibold text-gray-400 uppercase">
              Total Activities
            </span>
            <p className="text-xl font-extrabold text-slate-800 mt-1">
              {totalActivities} Planned
            </p>
          </div>
          <div className="bg-emerald-50/60 rounded-2xl p-4 border border-emerald-100">
            <span className="text-xs font-semibold text-emerald-600 uppercase">
              Completed
            </span>
            <p className="text-xl font-extrabold text-emerald-700 mt-1">
              {completedActivities} of {totalActivities} Done
            </p>
          </div>
          <div className="bg-blue-50/60 rounded-2xl p-4 border border-blue-100">
            <span className="text-xs font-semibold text-blue-600 uppercase">
              Estimated Activity Cost
            </span>
            <p className="text-xl font-extrabold text-blue-700 mt-1">
              ₹{totalEstimatedCost.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Day Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setSelectedDay("All")}
          className={`px-5 py-2.5 rounded-2xl font-semibold text-sm whitespace-nowrap transition-all ${
            selectedDay === "All"
              ? "bg-slate-900 text-white shadow-md shadow-slate-900/10"
              : "bg-white text-gray-600 border border-gray-200 hover:bg-slate-50"
          }`}
        >
          All Days ({totalActivities})
        </button>

        {dayNumbers.map((day) => {
          const dayCount = activities.filter((a) => a.dayNumber === day).length;
          return (
            <button
              key={day}
              onClick={() => setSelectedDay(String(day))}
              className={`px-5 py-2.5 rounded-2xl font-semibold text-sm whitespace-nowrap transition-all ${
                selectedDay === String(day)
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-slate-50"
              }`}
            >
              Day {day} {dayCount > 0 && <span className="opacity-80 text-xs ml-1">({dayCount})</span>}
            </button>
          );
        })}

        <button
          onClick={() => openAddModal(maxDay + 1)}
          className="px-4 py-2.5 rounded-2xl font-semibold text-xs text-blue-600 bg-blue-50 hover:bg-blue-100 transition whitespace-nowrap border border-dashed border-blue-300"
        >
          + Add Day {maxDay + 1}
        </button>
      </div>

      {/* Activities Timeline / Cards List */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100">
            <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-400 text-sm mt-3">Loading itinerary...</p>
          </div>
        ) : filteredActivities.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-gray-200 space-y-4">
            <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-2xl mx-auto">
              <FaCalendarDay />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-lg">
                No activities planned for {selectedDay === "All" ? "this trip" : `Day ${selectedDay}`}
              </h3>
              <p className="text-gray-400 text-sm mt-1">
                Start crafting your dream trip schedule by adding your first stop!
              </p>
            </div>
            <button
              onClick={() => openAddModal(selectedDay === "All" ? 1 : Number(selectedDay))}
              className="inline-flex items-center gap-2 bg-blue-600 text-white font-semibold px-5 py-2.5 rounded-xl text-sm hover:bg-blue-700 transition"
            >
              <FaPlus /> Add Activity Now
            </button>
          </div>
        ) : (
          filteredActivities.map((item) => {
            const config = CATEGORY_CONFIG[item.category] || CATEGORY_CONFIG.Activity;
            return (
              <div
                key={item.id}
                className={`relative overflow-hidden bg-white rounded-3xl p-6 border transition-all duration-200 hover:shadow-md ${
                  item.completed
                    ? "border-emerald-200 bg-emerald-50/20 shadow-sm"
                    : "border-gray-200 hover:border-blue-300 shadow-sm"
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  {/* Left: Status Toggle & Info */}
                  <div className="flex items-start gap-4">
                    <button
                      onClick={() => handleToggle(item)}
                      title={item.completed ? "Mark incomplete" : "Mark completed"}
                      className="mt-1 text-2xl transition hover:scale-110 flex-shrink-0"
                    >
                      {item.completed ? (
                        <FaCheckCircle className="text-emerald-500" />
                      ) : (
                        <FaRegCircle className="text-gray-300 hover:text-blue-500" />
                      )}
                    </button>

                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Day pill */}
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-700">
                          Day {item.dayNumber || 1}
                        </span>

                        {/* Visited / Pending Badge */}
                        {item.completed ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <FaCheck className="text-[10px]" /> Visited Place
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-600">
                            Pending
                          </span>
                        )}

                        {/* Time pill */}
                        {item.time && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700">
                            <FaClock className="text-[10px]" /> {item.time}
                          </span>
                        )}

                        {/* Category badge */}
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold border ${config.badgeClass}`}
                        >
                          {config.icon}
                          <span>{item.category || "Activity"}</span>
                        </span>
                      </div>

                      {/* Title */}
                      <h3
                        className={`text-lg font-bold transition ${
                          item.completed ? "line-through text-gray-500" : "text-slate-800"
                        }`}
                      >
                        {item.title}
                      </h3>

                      {/* Location & Cost Details */}
                      <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-gray-500">
                        {item.location && (
                          <div className="flex items-center gap-1.5 text-slate-600">
                            <FaMapMarkerAlt className="text-red-500" />
                            <span>{item.location}</span>
                          </div>
                        )}

                        {item.cost !== undefined && item.cost !== null && item.cost > 0 && (
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-xl text-xs border border-emerald-200">
                              <FaRupeeSign className="text-[10px]" />
                              <span>₹{Number(item.cost).toLocaleString()}</span>
                            </div>
                            <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-100 flex items-center gap-1">
                              <span>👑</span> Paid by Leader • Credited in Splitwise
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Notes / Tips */}
                      {item.notes && (
                        <div className="flex items-start gap-2 bg-slate-50 p-3 rounded-2xl text-xs text-gray-600 mt-2 border border-gray-100 max-w-2xl">
                          <FaStickyNote className="text-amber-500 mt-0.5 flex-shrink-0" />
                          <p className="leading-relaxed">{item.notes}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex items-center gap-2 self-end md:self-start pt-2 md:pt-0">
                    <button
                      onClick={() => openEditModal(item)}
                      className="p-2 rounded-xl text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition"
                      title="Edit activity"
                    >
                      <FaEdit className="text-sm" />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition"
                      title="Delete activity"
                    >
                      <FaTrash className="text-sm" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ADD / EDIT ACTIVITY MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-2 border-b border-gray-100">
              <h2 className="text-2xl font-bold text-slate-800">
                {editingItem ? "Edit Activity" : "Add Itinerary Activity"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Day Number
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.dayNumber}
                    onChange={(e) => setFormData({ ...formData, dayNumber: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Time / Slot
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 10:00 AM or Morning"
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                  Activity Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Visit Eiffel Tower & Summit Tour"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl p-3 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="Sightseeing">🏛️ Sightseeing</option>
                    <option value="Food">🍽️ Food & Dining</option>
                    <option value="Activity">🏄 Activity / Adventure</option>
                    <option value="Transport">🚗 Transport</option>
                    <option value="Hotel">🏨 Hotel / Stay</option>
                    <option value="Relaxation">☕ Relaxation / Spa</option>
                    <option value="Shopping">🛍️ Shopping</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Estimated Cost (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={formData.cost}
                    onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              {/* Leader Auto-Split / Splitwise Integration */}
              {Number(formData.cost) > 0 && (
                <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-2xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center text-sm font-bold shadow-sm">
                      👑
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        Paid by Leader (Auto-Split on Splitwise Board)
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Trip Leader pays ₹{Number(formData.cost).toLocaleString()} upfront; fair share is credited to Leader and debited to members.
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoAddToExpenses}
                    onChange={(e) => setAutoAddToExpenses(e.target.checked)}
                    className="w-5 h-5 text-blue-600 rounded-lg cursor-pointer accent-blue-600 shrink-0"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                  Location / Venue (Map)
                </label>
                <LocationPicker
                  location={formData.location}
                  latitude={formData.latitude}
                  longitude={formData.longitude}
                  onChange={(loc, lat, lng) => setFormData({ ...formData, location: loc, latitude: lat, longitude: lng })}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                  Notes & Helpful Tips
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Pre-booked tickets, reach 15 mins prior, carry camera..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition shadow-sm disabled:opacity-50"
                >
                  {submitting ? "Saving..." : editingItem ? "Save Changes" : "Add Activity"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ItinerarySection;
