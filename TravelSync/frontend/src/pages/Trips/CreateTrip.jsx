import { useState, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useTranslation } from "react-i18next";
import { createTrip } from "../../api/tripApi";
import { getDestinationImage } from "../../utils/destinationImages";
import {
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaWallet,
  FaUsers,
  FaArrowLeft,
  FaCheck,
  FaSpinner,
  FaCompass,
} from "react-icons/fa";
import toast from "react-hot-toast";

// Curated Popular Destinations with Inspiration Notes
const popularDestinations = [
  {
    name: "Lonavala",
    emoji: "🏔️",
    desc: "Lush green valleys, Tiger Leap, Bhushi dam, and scenic monsoon waterfalls.",
    budget: 25000,
  },
  {
    name: "Mahabaleshwar",
    emoji: "🍓",
    desc: "Strawberry farms, Arthur's Seat viewpoint, Venna Lake boating, and pleasant weather.",
    budget: 30000,
  },
  {
    name: "Alibaug",
    emoji: "🏖️",
    desc: "Golden sandy beaches, Murud Janjira coastal fort, water sports, and Konkani cuisine.",
    budget: 28000,
  },
  {
    name: "Manali",
    emoji: "🏔️",
    desc: "Breathtaking Himalayan peaks, Solang valley adventures, and cozy riverside cafes.",
    budget: 40000,
  },
  {
    name: "Goa",
    emoji: "🏖️",
    desc: "Sun-kissed beaches, coastal seafood, water sports, and vibrant night markets.",
    budget: 35000,
  },
  {
    name: "Tadoba",
    emoji: "🐅",
    desc: "Famous Maharashtra tiger safari, wildlife sanctuary, and pristine jungle lodges.",
    budget: 32000,
  },
];

function CreateTrip() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);

  // Travel Vibes
  const travelVibes = [
    { id: "family", label: t('auth.tagline', 'Family Vacation'), emoji: "👨‍👩‍👧‍👦" },
    { id: "friends", label: "Friends Group", emoji: "🎒" },
    { id: "couples", label: "Couples / Romance", emoji: "👫" },
    { id: "adventure", label: "Adventure & Trek", emoji: "🧗" },
    { id: "relaxed", label: "Relax & Wellness", emoji: "🧘" },
  ];

  // Form State
  const [destination, setDestination] = useState("");
  const [selectedVibe, setSelectedVibe] = useState("family");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [budget, setBudget] = useState(25000);

  // Calculate Duration in Days and Nights
  const durationInfo = useMemo(() => {
    if (!startDate || !endDate) return null;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = end - start;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    if (diffDays <= 0) {
      return { days: 0, nights: 0, isValid: false, text: "End date must be after start date" };
    }
    const nights = Math.max(0, diffDays - 1);
    return {
      days: diffDays,
      nights: nights,
      isValid: true,
      text: `${diffDays} Day${diffDays > 1 ? "s" : ""} • ${nights} Night${nights !== 1 ? "s" : ""}`,
    };
  }, [startDate, endDate]);

  const handleSelectPreset = (preset) => {
    setDestination(preset.name);
    setDescription(preset.desc);
    if (preset.budget) {
      setBudget(preset.budget);
    }
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!destination.trim()) {
      toast.error(t('trips.field_destination_placeholder', "Please enter a destination name"));
      return;
    }

    if (durationInfo && !durationInfo.isValid) {
      toast.error("End date cannot be earlier than start date");
      return;
    }

    setLoading(true);
    const toastId = toast.loading("Setting up your trip dashboard...");

    try {
      const payload = {
        destination: destination.trim(),
        description: description.trim() || `Exciting ${selectedVibe} trip to ${destination.trim()}`,
        startDate: startDate || null,
        endDate: endDate || null,
        budget: Number(budget) || 0,
      };

      const res = await createTrip(payload);
      toast.success(t('common.success', "Trip created successfully! 🎉"), { id: toastId });

      const newTripId = res.data?.id;
      if (newTripId) {
        localStorage.setItem(`trip_${newTripId}_activities`, JSON.stringify([]));
        localStorage.setItem(`travelsync_expenses_${newTripId}`, JSON.stringify([]));
        localStorage.setItem(`travelsync_settlements_${newTripId}`, JSON.stringify({}));
        navigate(`/trip/${newTripId}`);
      } else {
        navigate("/trips");
      }
    } catch (err) {
      console.error("Failed to create trip:", err);
      toast.error("Could not save trip. Please try again.", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6 pb-16 animate-in fade-in duration-300">
        {/* Top Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            to="/trips"
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-blue-600 transition"
          >
            <FaArrowLeft /> {t('common.back', 'Back to All Trips')}
          </Link>
          <span className="text-xs font-bold px-3 py-1 bg-blue-50 text-blue-700 rounded-full">
            ✨ Smart Trip Studio
          </span>
        </div>

        {/* Header Title */}
        <div className="ts-hero-gradient rounded-3xl p-7 sm:p-10 text-white shadow-[0_18px_40px_-14px_rgba(23,107,135,0.35)] relative overflow-hidden">
          <img
            src={getDestinationImage(destination || "valley", 0)}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity pointer-events-none"
          />
          <div className="relative z-10 max-w-2xl">
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              {t('trips.create_title', 'Plan Your Next Family Adventure')}
            </h1>
            <p className="mt-2 text-white/80 text-xs sm:text-sm leading-relaxed">
              {t('trips.create_subtitle', 'Set up your destination, dates, budget, and invite friends and family.')}
            </p>
          </div>
        </div>

        {/* Form Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-6"
          >
            {/* 1. Destination */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700 uppercase">
                1. {t('trips.field_destination', 'Where are you traveling?')} *
              </label>

              <div className="relative">
                <FaMapMarkerAlt className="absolute left-4 top-3.5 text-blue-600 text-sm" />
                <input
                  type="text"
                  required
                  placeholder={t('trips.field_destination_placeholder', 'e.g. Mahabaleshwar, Lonavala, Alibaug, Goa...')}
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full border border-gray-200 rounded-2xl p-3 pl-11 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              {/* Inspiration Chips */}
              <div className="pt-1">
                <p className="text-xs text-gray-400 mb-2 font-semibold flex items-center gap-1">
                  <FaCompass className="text-blue-500" /> {t('landing.destinations_title', 'Popular Destination Suggestions')}:
                </p>
                <div className="flex flex-wrap gap-2">
                  {popularDestinations.map((p) => (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => handleSelectPreset(p)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        destination.toLowerCase() === p.name.toLowerCase()
                          ? "bg-blue-600 text-white shadow-sm scale-105"
                          : "bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/80"
                      }`}
                    >
                      <span>{p.emoji}</span>
                      <span>{p.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 2. Travel Style */}
            <div className="space-y-3 pt-4 border-t border-gray-100">
              <label className="block text-xs font-bold text-slate-700 uppercase">
                2. {t('trips.field_category', "What's the Travel Style?")}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {travelVibes.map((vibe) => (
                  <button
                    key={vibe.id}
                    type="button"
                    onClick={() => setSelectedVibe(vibe.id)}
                    className={`flex items-center gap-2 p-3 rounded-2xl text-xs font-bold border transition-all text-left ${
                      selectedVibe === vibe.id
                        ? "bg-blue-50 border-blue-500 text-blue-800 shadow-xs ring-1 ring-blue-500"
                        : "border-gray-200 text-gray-700 hover:bg-slate-50"
                    }`}
                  >
                    <span>{vibe.emoji}</span>
                    <span>{vibe.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Dates */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-gray-100">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                  {t('trips.field_start_date', 'Start Date')}
                </label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full border border-gray-200 rounded-2xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                  {t('trips.field_end_date', 'End Date')}
                </label>
                <input
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full border border-gray-200 rounded-2xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            {/* Duration Badge */}
            {durationInfo && (
              <div
                className={`p-3 rounded-2xl text-xs font-bold flex items-center justify-between ${
                  durationInfo.isValid
                    ? "bg-blue-50 text-blue-800 border border-blue-100"
                    : "bg-rose-50 text-rose-700 border border-rose-100"
                }`}
              >
                <span>Calculated Trip Duration:</span>
                <span>{durationInfo.text}</span>
              </div>
            )}

            {/* 4. Total Budget */}
            <div className="pt-4 border-t border-gray-100">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                {t('trips.field_budget', 'Estimated Group Budget (₹)')}
              </label>
              <input
                type="number"
                min="1000"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full border border-gray-200 rounded-2xl p-3 text-sm font-black text-slate-800 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            {/* Description */}
            <div className="pt-4 border-t border-gray-100">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                {t('trips.field_description', 'Trip Description & Notes')}
              </label>
              <textarea
                rows={3}
                placeholder={t('trips.field_description_placeholder', 'Details about hotel stay, vehicle, sightseeing spots...')}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full border border-gray-200 rounded-2xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            {/* Submit */}
            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-3.5 rounded-xl bg-[#176B87] hover:bg-[#12566D] text-white font-bold text-sm shadow-md shadow-[#176B87]/25 transition active:scale-[0.98] flex items-center gap-2 disabled:opacity-70 cursor-pointer"
              >
                {loading && <FaSpinner className="animate-spin" />}
                {loading ? t('common.saving', "Creating...") : t('trips.create_submit_btn', "Save & Plan Journey")}
              </button>
            </div>
          </form>

          {/* RIGHT: Live Visual Preview */}
          <div className="lg:col-span-5 space-y-6 sticky top-24">
            <div className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-lg">
              <div className="relative h-56 overflow-hidden bg-slate-100">
                <img
                  src={getDestinationImage(destination || "valley", 2)}
                  alt={destination || "Trip preview"}
                  className="w-full h-full object-cover transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#172B3A]/85 via-[#172B3A]/20 to-transparent" />
                <span className="absolute top-4 left-4 text-[10px] font-bold uppercase tracking-widest text-white bg-[#176B87]/90 backdrop-blur-sm px-3 py-1 rounded-full">
                  Live Trip Preview
                </span>
                <div className="absolute bottom-4 left-5 right-5 text-white">
                  <h3 className="text-2xl font-extrabold leading-tight">
                    {destination || "Your Next Destination"}
                  </h3>
                  <p className="text-xs text-white/80 mt-1">
                    {travelVibes.find((v) => v.id === selectedVibe)?.emoji}{" "}
                    {travelVibes.find((v) => v.id === selectedVibe)?.label}
                  </p>
                </div>
              </div>

              <div className="p-5 space-y-3 text-xs">
                <div className="flex justify-between items-center py-2 border-b border-slate-100">
                  <span className="text-[#5B7083] font-medium">{t('dashboard.total_budget', 'Estimated Budget')}</span>
                  <strong className="text-[#176B87] font-extrabold text-base">
                    ₹{Number(budget).toLocaleString()}
                  </strong>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-100">
                  <span className="text-[#5B7083] font-medium">{t('common.date', 'Dates')}</span>
                  <span className="text-[#172B3A] font-semibold">
                    {startDate && endDate ? `${startDate} → ${endDate}` : "Select travel dates"}
                  </span>
                </div>
                {durationInfo && durationInfo.isValid && (
                  <div className="flex justify-between items-center py-1">
                    <span className="text-[#5B7083] font-medium">Duration</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E6F2F6] text-[#176B87] font-bold">
                      {durationInfo.text}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default CreateTrip;