import { useState } from "react";
import { Link } from "react-router-dom";
import { aiService } from "../../services/aiService";
import { soundFx } from "../../utils/soundEffects";
import {
  FaMagic,
  FaRobot,
  FaRoute,
  FaSuitcase,
  FaWallet,
  FaArrowRight,
  FaCheckCircle,
  FaCompass,
} from "react-icons/fa";
import toast from "react-hot-toast";

const AI_TABS = [
  { id: "itinerary", title: "Smart Itinerary", icon: <FaRoute /> },
  { id: "copilot", title: "Travel Concierge", icon: <FaCompass /> },
  { id: "packing", title: "Smart Packing", icon: <FaSuitcase /> },
  { id: "budget", title: "FairSplit Optimizer", icon: <FaWallet /> },
];

export default function AIFeaturesShowcase() {
  const [activeTab, setActiveTab] = useState("itinerary");
  const [demoDestination, setDemoDestination] = useState("Goa");
  const [demoDays, setDemoDays] = useState(3);
  const [isDemoLoading, setIsDemoLoading] = useState(false);
  const [demoResult, setDemoResult] = useState(null);

  const handleRunDemo = async () => {
    soundFx.playEngineRev();
    setIsDemoLoading(true);
    try {
      const plan = await aiService.generateItinerary({
        destination: demoDestination,
        days: demoDays,
        budgetTier: "Moderate",
        travelStyle: "Friends & Roadtrip",
      });
      setDemoResult(plan);
      soundFx.playLaunchChime();
      toast.success("Itinerary Generated! ✨");
    } catch {
      toast.error("Demo failed to load");
    } finally {
      setIsDemoLoading(false);
    }
  };

  return (
    <section className="py-20 md:py-28 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 text-white relative overflow-hidden select-none border-t border-slate-800">
      {/* Ambient Glows */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 rounded-full bg-blue-600/15 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 rounded-full bg-cyan-500/15 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/15 border border-blue-400/30 text-cyan-300 text-xs font-black uppercase tracking-wider">
            <FaMagic className="animate-spin text-amber-300" style={{ animationDuration: "8s" }} />
            <span>Smart Travel Intelligence</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            Built for Modern <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300 bg-clip-text text-transparent">Effortless Travel</span>
          </h2>

          <p className="text-slate-400 text-xs sm:text-base leading-relaxed">
            Eliminate endless group chat debates. TravelSync crafts complete vacations, recommends optimal budgets, optimizes packing, and guides you on every road trip mile.
          </p>
        </div>

        {/* Feature Category Tabs */}
        <div className="flex items-center justify-center gap-2 mb-10 overflow-x-auto no-scrollbar">
          {AI_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                soundFx.playClick();
              }}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-extrabold transition-all border ${
                activeTab === tab.id
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-400 shadow-lg shadow-blue-500/30 scale-105"
                  : "bg-slate-800/80 text-slate-400 border-slate-700/80 hover:text-white hover:bg-slate-800"
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.title}</span>
            </button>
          ))}
        </div>

        {/* Tab 1: 1-Click Itinerary (Interactive Live Simulator) */}
        {activeTab === "itinerary" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl backdrop-blur-xl">
            <div className="lg:col-span-5 space-y-5">
              <span className="text-xs font-black text-cyan-400 uppercase tracking-wider">
                Instant Day-by-Day Generation
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                Plan Any Multi-Day Trip in 3 Seconds Flat
              </h3>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                Choose your destination and trip length. The smart planner coordinates morning, afternoon, evening, and night activities with realistic timings, route ordering, and cost forecasts.
              </p>

              {/* Interactive Mini-Form Controls */}
              <div className="space-y-3 pt-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase">Destination</label>
                  <div className="flex gap-2 mt-1">
                    {["Goa", "Manali", "Jaipur", "Kerala"].map((d) => (
                      <button
                        key={d}
                        onClick={() => setDemoDestination(d)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
                          demoDestination === d
                            ? "bg-blue-600 border-blue-500 text-white"
                            : "bg-slate-800 border-slate-700 text-slate-300"
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase">Duration: {demoDays} Days</label>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={demoDays}
                    onChange={(e) => setDemoDays(Number(e.target.value))}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 mt-1"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={handleRunDemo}
                    disabled={isDemoLoading}
                    className="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-blue-500/25 transition flex items-center gap-2"
                  >
                    {isDemoLoading ? <FaCompass className="animate-spin" /> : <FaMagic />}
                    <span>Generate Instant Plan</span>
                  </button>

                  <Link
                    to="/ai-planner"
                    className="px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-extrabold text-xs sm:text-sm flex items-center gap-2 transition"
                  >
                    <span>Full Planner</span>
                    <FaArrowRight className="text-xs" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Live Result Preview Mockup */}
            <div className="lg:col-span-7 bg-slate-950 rounded-2xl p-5 sm:p-6 border border-slate-800 shadow-inner space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs">
                <span className="text-cyan-400 font-bold flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                  {demoDestination} Itinerary Preview
                </span>
                <span className="text-slate-500 font-bold">{demoDays} Days Planned</span>
              </div>

              {demoResult ? (
                <div className="space-y-3 max-h-80 overflow-y-auto no-scrollbar">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex justify-between items-center">
                    <div>
                      <div className="text-xs font-bold text-slate-300">Estimated Total Cost</div>
                      <div className="text-lg font-black text-emerald-400">
                        ₹{demoResult.estimatedTotalCost.toLocaleString()}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300 text-[10px] font-bold">
                      {demoResult.budgetTier}
                    </span>
                  </div>

                  {demoResult.days.map((d) => (
                    <div key={d.dayNumber} className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                      <div className="text-xs font-black text-blue-400">
                        Day {d.dayNumber}: {d.title}
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300">
                        {d.slots.slice(0, 2).map((s, i) => (
                          <div key={i} className="p-2 rounded-lg bg-slate-800/80">
                            <span className="text-[10px] text-cyan-300 font-bold block">{s.period} ({s.time})</span>
                            <span className="line-clamp-2">{s.desc}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-slate-500 space-y-2">
                  <FaMagic className="text-3xl mx-auto text-blue-400/40" />
                  <p className="text-xs font-bold">Click "Generate Instant Plan" to preview an optimized route</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Travel Concierge */}
        {activeTab === "copilot" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl backdrop-blur-xl">
            <div className="space-y-4">
              <span className="text-xs font-black text-amber-400 uppercase tracking-wider">
                Universal Travel Assistant
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                Travel Concierge: Your 24/7 Road &amp; Travel Companion
              </h3>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                Floating directly at your fingertips across the entire website. Ask your Concierge to find hidden restaurants, recommend sunrise photo spots, translate regional phrases, or draft emergency WhatsApp broadcasts.
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                <li className="flex items-center gap-2.5">
                  <FaCheckCircle className="text-cyan-400" /> Conversational trip answers &amp; local tips
                </li>
                <li className="flex items-center gap-2.5">
                  <FaCheckCircle className="text-cyan-400" /> Voice read-aloud support for hands-free driving
                </li>
                <li className="flex items-center gap-2.5">
                  <FaCheckCircle className="text-cyan-400" /> 1-Click WhatsApp group announcement generator
                </li>
              </ul>
            </div>

            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 shadow-inner space-y-3">
              <div className="p-3 rounded-xl bg-blue-600/20 border border-blue-500/30 text-xs text-blue-200">
                💬 <strong>You:</strong> "What are 3 hidden gem sunset viewpoints in Goa that tourists miss?"
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 space-y-1.5 leading-relaxed">
                <span className="text-cyan-400 font-extrabold flex items-center gap-1.5">
                  <FaCompass /> Travel Concierge:
                </span>
                <p>1. 🌅 <strong>Cabo de Rama Fort Cliff:</strong> Dramatic panoramic sea view in South Goa with zero commercial stalls.</p>
                <p>2. 🌊 <strong>Heart-Shaped Lake, Chicalim:</strong> Secluded coastal sunset lake atop Bogmalo cliff.</p>
                <p>3. ⛪ <strong>Our Lady of the Mount, Old Goa:</strong> Sunset view over Mandovi River and church spires.</p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Smart Packing */}
        {activeTab === "packing" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl backdrop-blur-xl">
            <div className="space-y-4">
              <span className="text-xs font-black text-rose-400 uppercase tracking-wider">
                Automated Packing Intelligence
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                Never Leave Crucial Travel Gear Behind
              </h3>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                Smart algorithms cross-reference destination weather forecasts and trip duration to assemble tailored packing checklists across Documents, Attire, Electronics, and Medical First-Aid.
              </p>
              <Link
                to="/checklist"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-extrabold text-xs sm:text-sm shadow-md transition hover:scale-105"
              >
                <span>Try Packing Checklist</span>
                <FaArrowRight className="text-xs" />
              </Link>
            </div>

            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 shadow-inner space-y-2">
              {[
                { title: "Waterproof Rain Windbreaker", cat: "Attire", bag: "Handbag" },
                { title: "20,000mAh Power Bank & Fast Cables", cat: "Tech", bag: "Handbag" },
                { title: "Motion Sickness Avomine Tablets", cat: "Medical", bag: "First-Aid" },
                { title: "Original Driving License & Digilocker", cat: "Documents", bag: "Wallet" },
              ].map((item, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-200 font-semibold">✓ {item.title}</span>
                  <span className="px-2 py-0.5 rounded-md bg-blue-500/20 text-cyan-300 font-bold text-[10px]">
                    {item.bag}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Expense Optimizer */}
        {activeTab === "budget" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl backdrop-blur-xl">
            <div className="space-y-4">
              <span className="text-xs font-black text-emerald-400 uppercase tracking-wider">
                Fair Group Expense Settlement
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                Mathematically Optimal Debt Settlement
              </h3>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                No more confusing spreadsheet ledgers. Our smart algorithm calculates the exact minimum number of UPI transfers needed so everyone pays their fair share with zero drama.
              </p>
              <Link
                to="/budget"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-extrabold text-xs sm:text-sm shadow-md transition hover:scale-105"
              >
                <span>Open Budget &amp; Split</span>
                <FaArrowRight className="text-xs" />
              </Link>
            </div>

            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 shadow-inner space-y-3">
              <div className="text-xs font-bold text-slate-400">Smart Minimum Transfer Optimization:</div>
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-200">Rahul pays You</span>
                <span className="font-extrabold text-emerald-400">₹3,450 (Settles Hotel)</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-200">Priya pays You</span>
                <span className="font-extrabold text-emerald-400">₹2,100 (Settles Fuel &amp; Tolls)</span>
              </div>
              <div className="text-[11px] text-cyan-400 font-semibold pt-1">
                ✓ Solved with just 2 UPI transactions instead of 8 separate transfers!
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
