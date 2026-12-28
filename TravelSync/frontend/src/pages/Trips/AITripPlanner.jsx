import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { aiService } from "../../services/aiService";
import { getDestinationImage } from "../../utils/destinationImages";
import { soundFx } from "../../utils/soundEffects";
import {
  FaRobot,
  FaMagic,
  FaCalendarAlt,
  FaWallet,
  FaUsers,
  FaMapMarkerAlt,
  FaCheck,
  FaCopy,
  FaDownload,
  FaPlus,
  FaUtensils,
  FaCompass,
  FaCloudSun,
  FaInfoCircle,
} from "react-icons/fa";
import toast from "react-hot-toast";

const PRESET_DESTINATIONS = [
  "Goa",
  "Manali",
  "Kerala",
  "Jaipur",
  "Ladakh",
  "Ooty & Coorg",
  "Rishikesh",
  "Dubai",
];

const TRAVEL_STYLES = [
  { id: "friends", label: "Friends & Roadtrip", icon: "🚗" },
  { id: "family", label: "Family Vacation", icon: "👨‍👩‍👧‍👦" },
  { id: "solo", label: "Solo Explorer", icon: "🎒" },
  { id: "couple", label: "Romantic Couple", icon: "✨" },
  { id: "adventure", label: "Adventure & Treks", icon: "🧗" },
];

const BUDGET_TIERS = [
  { id: "Budget", label: "Budget Friendly", sub: "Hostels, street eats, public transit" },
  { id: "Moderate", label: "Balanced Comfort", sub: "3-star stays, cabs, boutique cafes" },
  { id: "Luxury", label: "Luxury Indulgence", sub: "5-star resorts, private SUVs, fine dining" },
];

const INTEREST_TAGS = [
  "Beaches & Sunset",
  "Mountain Treks",
  "Local Food & Cafes",
  "Heritage & Forts",
  "Nightlife & Shacks",
  "Photography & Nature",
];

export default function AITripPlanner() {
  const navigate = useNavigate();
  const [destination, setDestination] = useState("Goa");
  const [days, setDays] = useState(3);
  const [selectedStyle, setSelectedStyle] = useState("friends");
  const [selectedBudget, setSelectedBudget] = useState("Moderate");
  const [selectedInterests, setSelectedInterests] = useState(["Beaches & Sunset", "Local Food & Cafes"]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [itinerary, setItinerary] = useState(null);

  const toggleInterest = (tag) => {
    if (selectedInterests.includes(tag)) {
      setSelectedInterests(selectedInterests.filter((t) => t !== tag));
    } else {
      setSelectedInterests([...selectedInterests, tag]);
    }
  };

  const handleGenerate = async () => {
    if (!destination.trim()) {
      toast.error("Please enter a destination");
      return;
    }

    soundFx.playEngineRev();
    setIsGenerating(true);

    try {
      const generated = await aiService.generateItinerary({
        destination,
        days,
        budgetTier: selectedBudget,
        travelStyle: TRAVEL_STYLES.find((s) => s.id === selectedStyle)?.label || "Group Trip",
        interests: selectedInterests,
      });

      setItinerary(generated);
      soundFx.playLaunchChime();
      toast.success(`✨ ${days}-Day Itinerary for ${destination} generated successfully!`);
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate plan. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveToTrips = () => {
    if (!itinerary) return;

    try {
      // Create local trip object and store in localStorage for immediate reflection in Trips
      const existingTrips = JSON.parse(localStorage.getItem("travelsync_custom_trips") || "[]");
      const newTrip = {
        id: Date.now(),
        title: `${destination} Explorer Getaway`,
        destination: destination,
        description: itinerary.summary,
        startDate: new Date().toISOString().split("T")[0],
        endDate: new Date(Date.now() + days * 86400000).toISOString().split("T")[0],
        budget: itinerary.estimatedTotalCost,
        status: "Upcoming",
        membersCount: 4,
        itinerary: itinerary.days,
        aiGenerated: true,
      };

      existingTrips.unshift(newTrip);
      localStorage.setItem("travelsync_custom_trips", JSON.stringify(existingTrips));
      toast.success("Trip saved to your Trips catalog! 🚀");
      navigate("/trips");
    } catch {
      toast.error("Failed to save trip");
    }
  };

  const handleCopyItinerary = () => {
    if (!itinerary) return;
    let text = `🗺️ ${itinerary.destination.toUpperCase()} - ${itinerary.durationDays} DAY SMART ITINERARY\n`;
    text += `💰 Estimated Budget: ₹${itinerary.estimatedTotalCost.toLocaleString()} (${itinerary.budgetTier})\n`;
    text += `🌤️ Best Season: ${itinerary.bestSeason}\n\n`;

    itinerary.days.forEach((d) => {
      text += `📅 DAY ${d.dayNumber}: ${d.title}\n`;
      d.slots.forEach((s) => {
        text += `  • ${s.time} [${s.period}]: ${s.desc} (${s.cost})\n`;
      });
      text += `\n`;
    });

    text += `🍽️ Must-Try Foods: ${itinerary.mustTryFoods.join(", ")}\n`;
    text += `💡 Pro-Tip: ${itinerary.localEtiquette}\n`;

    navigator.clipboard.writeText(text);
    toast.success("Full itinerary copied to clipboard! 📋");
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-7xl mx-auto pb-16">
        {/* ── HEADER BANNER ── */}
        <div className="relative overflow-hidden ts-hero-gradient rounded-3xl p-6 sm:p-10 text-white shadow-[0_18px_40px_-14px_rgba(23,107,135,0.4)]">
          <img
            src={getDestinationImage(destination || "goa", 0)}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-luminosity pointer-events-none"
          />
          <div className="relative z-10 max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold uppercase tracking-wider">
              <FaMagic className="text-[#FF8A65]" />
              <span>AI Trip Architect</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Plan Your Perfect Family Itinerary
            </h1>
            <p className="text-white/80 text-xs sm:text-sm leading-relaxed max-w-2xl">
              Generate a structured day-by-day travel schedule with activity timing, cost breakdowns, and local dining recommendations.
            </p>
          </div>
          <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-[#FF8A65]/20 blur-3xl pointer-events-none" />
        </div>

        {/* ── STEP PROGRESS INDICATOR ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { num: "01", label: "Destination & Dates", active: Boolean(destination.trim()) },
            { num: "02", label: "Travel Style", active: Boolean(selectedStyle) },
            { num: "03", label: "Budget & Interests", active: Boolean(selectedBudget) },
            { num: "04", label: "Generated Plan", active: Boolean(itinerary) },
          ].map((step) => (
            <div
              key={step.num}
              className={`px-4 py-3 rounded-2xl border flex items-center gap-3 transition ${
                step.active
                  ? "bg-white border-[#64B5D0]/50 shadow-xs"
                  : "bg-white/60 border-slate-200/70"
              }`}
            >
              <span
                className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center shrink-0 ${
                  step.active ? "bg-[#176B87] text-white" : "bg-slate-100 text-slate-400"
                }`}
              >
                {step.active ? <FaCheck className="text-[10px]" /> : step.num}
              </span>
              <span className={`text-xs font-bold truncate ${step.active ? "text-[#172B3A]" : "text-slate-400"}`}>
                {step.label}
              </span>
            </div>
          ))}
        </div>

        {/* ── INPUT BUILDER & CONFIGURATOR ── */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
          <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
            <FaCompass className="text-blue-600" />
            <span>Customize Your Journey</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Destination Selection */}
            <div className="space-y-3">
              <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <FaMapMarkerAlt className="text-rose-500" /> Destination City or Region
              </label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Goa, Manali, Jaipur, Paris, Bali"
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none font-bold text-slate-800 transition"
              />
              {/* Quick destination presets */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {PRESET_DESTINATIONS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setDestination(preset);
                      soundFx.playClick();
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition border ${
                      destination.toLowerCase() === preset.toLowerCase()
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Duration Slider */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <FaCalendarAlt className="text-indigo-500" /> Trip Duration (Days)
                </label>
                <span className="px-3 py-1 rounded-xl bg-blue-50 text-blue-700 font-black text-sm">
                  {days} {days === 1 ? "Day" : "Days"}
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="7"
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-[11px] text-slate-400 font-semibold px-1">
                <span>1 Day (Quick)</span>
                <span>3-4 Days (Weekend)</span>
                <span>7 Days (Full Circuit)</span>
              </div>
            </div>
          </div>

          {/* Travel Style */}
          <div className="space-y-3 pt-2 border-t border-gray-100">
            <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <FaUsers className="text-cyan-600" /> Travel Companions & Style
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {TRAVEL_STYLES.map((style) => (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => {
                    setSelectedStyle(style.id);
                    soundFx.playClick();
                  }}
                  className={`p-3 rounded-2xl border text-center transition flex flex-col items-center gap-1.5 ${
                    selectedStyle === style.id
                      ? "bg-blue-50/80 border-blue-600 text-blue-900 shadow-sm"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span className="text-xl">{style.icon}</span>
                  <span className="text-xs font-extrabold">{style.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Budget Tier */}
          <div className="space-y-3 pt-2 border-t border-gray-100">
            <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <FaWallet className="text-emerald-600" /> Budget Category
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {BUDGET_TIERS.map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => {
                    setSelectedBudget(tier.id);
                    soundFx.playClick();
                  }}
                  className={`p-3.5 rounded-2xl border text-left transition ${
                    selectedBudget === tier.id
                      ? "bg-emerald-50/70 border-emerald-500 shadow-sm text-emerald-950"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <div className="font-black text-xs sm:text-sm text-slate-800">{tier.label}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{tier.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Interests & Vibes */}
          <div className="space-y-3 pt-2 border-t border-gray-100">
            <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
              Key Interests & Activities
            </label>
            <div className="flex flex-wrap gap-2">
              {INTEREST_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleInterest(tag)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition border ${
                    selectedInterests.includes(tag)
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                      : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/60"
                  }`}
                >
                  {selectedInterests.includes(tag) ? "✓ " : "+ "}
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Generate Button */}
          <div className="pt-4">
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#176B87] to-[#2B8CA8] hover:from-[#12566D] hover:to-[#176B87] text-white font-extrabold text-sm sm:text-base shadow-lg shadow-[#176B87]/25 transition active:scale-[0.99] flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <FaCompass className="animate-spin text-lg" />
                  <span>Generating Optimal Travel Route...</span>
                </>
              ) : (
                <>
                  <FaMagic className="text-[#FFD1C2]" />
                  <span>Generate Complete {days}-Day Itinerary</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* ── AI RESULT DISPLAY ── */}
        {itinerary && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-500">
            {/* Overview & Action Bar with Destination Cover */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="relative h-44 sm:h-52 overflow-hidden">
                <img
                  src={getDestinationImage(itinerary.destination, 0)}
                  alt={itinerary.destination}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#172B3A]/90 via-[#172B3A]/35 to-transparent" />
                <div className="absolute bottom-5 left-6 right-6 flex flex-col md:flex-row md:items-end justify-between gap-4 text-white">
                  <div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/90 text-white text-[10px] font-bold uppercase tracking-wider">
                      Curated Itinerary
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-extrabold mt-2">
                      {itinerary.destination} — {itinerary.durationDays} Days
                    </h3>
                    <p className="text-white/80 text-xs sm:text-sm mt-1 max-w-2xl line-clamp-2">{itinerary.summary}</p>
                  </div>
                  <div className="flex items-center flex-wrap gap-2 shrink-0">
                    <button
                      onClick={handleCopyItinerary}
                      className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <FaCopy /> Copy Plan
                    </button>
                    <button
                      onClick={handleSaveToTrips}
                      className="px-5 py-2 rounded-xl bg-[#FF8A65] hover:bg-[#F2744D] text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition cursor-pointer"
                    >
                      <FaPlus /> Save to My Trips
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-6">

              {/* Key Quick Facts */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100">
                  <div className="text-[11px] font-bold text-blue-600 uppercase flex items-center gap-1.5">
                    <FaWallet /> Estimated Cost
                  </div>
                  <div className="text-2xl font-black text-slate-900 mt-1">
                    ₹{itinerary.estimatedTotalCost.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Approx. per group (4 travelers)</div>
                </div>

                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-100">
                  <div className="text-[11px] font-bold text-amber-700 uppercase flex items-center gap-1.5">
                    <FaCloudSun /> Best Season
                  </div>
                  <div className="text-xs font-bold text-slate-800 mt-1 leading-snug">
                    {itinerary.bestSeason}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100">
                  <div className="text-[11px] font-bold text-indigo-700 uppercase flex items-center gap-1.5">
                    <FaInfoCircle /> Local Etiquette Tip
                  </div>
                  <div className="text-xs font-bold text-slate-800 mt-1 leading-snug">
                    {itinerary.localEtiquette}
                  </div>
                </div>
              </div>

              {/* Budget Allocation Progress Bars */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                <div className="text-xs font-black text-slate-700 uppercase tracking-wider">
                  Smart Budget Allocation
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <div className="flex justify-between text-xs text-slate-600 font-semibold mb-1">
                      <span>Stays & Hotels (40%)</span>
                      <span className="font-bold">₹{itinerary.costBreakdown.stay.toLocaleString()}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div className="h-full bg-blue-600 rounded-full" style={{ width: "40%" }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs text-slate-600 font-semibold mb-1">
                      <span>Dining & Food (28%)</span>
                      <span className="font-bold">₹{itinerary.costBreakdown.food.toLocaleString()}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div className="h-full bg-amber-500 rounded-full" style={{ width: "28%" }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs text-slate-600 font-semibold mb-1">
                      <span>Transport & Fuel (18%)</span>
                      <span className="font-bold">₹{itinerary.costBreakdown.transport.toLocaleString()}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div className="h-full bg-cyan-600 rounded-full" style={{ width: "18%" }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs text-slate-600 font-semibold mb-1">
                      <span>Tickets & Buffer (14%)</span>
                      <span className="font-bold">₹{itinerary.costBreakdown.activities.toLocaleString()}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: "14%" }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Must Try Foods */}
              <div className="space-y-2">
                <span className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <FaUtensils className="text-amber-500" /> Must-Try Culinary Dishes
                </span>
                <div className="flex flex-wrap gap-2">
                  {itinerary.mustTryFoods.map((food, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-bold text-xs"
                    >
                      🍴 {food}
                    </span>
                  ))}
                </div>
              </div>
              </div>
            </div>

            {/* Day-by-Day Interactive Schedule Timeline */}
            <div className="space-y-4">
              <h3 className="text-xl font-extrabold text-[#172B3A]">Day-by-Day Journey Schedule</h3>
              <div className="grid grid-cols-1 gap-5">
                {itinerary.days.map((day) => (
                  <div
                    key={day.dayNumber}
                    className="ts-card p-6 sm:p-7 space-y-4"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#176B87] text-white font-extrabold text-sm flex items-center justify-center shadow-sm">
                          D{day.dayNumber}
                        </div>
                        <h4 className="text-base sm:text-lg font-extrabold text-[#172B3A]">{day.title}</h4>
                      </div>
                      <span className="text-xs text-[#5B7083] font-semibold">Day {day.dayNumber} of {itinerary.durationDays}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                      {day.slots.map((slot, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/70 flex flex-col justify-between space-y-2 hover:bg-white hover:border-[#64B5D0]/50 hover:shadow-sm transition"
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold uppercase text-[#176B87] bg-[#E6F2F6] px-2 py-0.5 rounded-full">
                                {slot.period}
                              </span>
                              <span className="text-[11px] font-semibold text-[#5B7083]">{slot.time}</span>
                            </div>
                            <h5 className="font-bold text-xs sm:text-sm text-[#172B3A] mt-2">
                              {slot.title}
                            </h5>
                            <p className="text-[11px] text-[#5B7083] leading-relaxed mt-1">
                              {slot.desc}
                            </p>
                          </div>
                          <div className="text-[11px] font-bold text-emerald-700 pt-1.5 border-t border-slate-200/60">
                            Est. {slot.cost}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
