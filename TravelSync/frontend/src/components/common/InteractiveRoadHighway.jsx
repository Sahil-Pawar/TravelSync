import { useState, useRef, useEffect, memo } from "react";
import { TravelBus, AdventureBike, CamperVan, ExpeditionSUV } from "./TravelVehicles";
import { FaCompass, FaMapPin, FaSatellite, FaArrowRight } from "react-icons/fa";
import { MAHARASHTRA_ROUTES, getDynamicRouteIndex } from "../../constants/maharashtraRoutes";

function InteractiveRoadHighway({ onReplayIntro }) {
  // Automatically select the daily featured corridor & change on every page visit
  const [activeIdx, setActiveIdx] = useState(() => getDynamicRouteIndex(MAHARASHTRA_ROUTES.length));
  const videoRef = useRef(null);

  // Automatically cycle through real-world scenic corridors every 8 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % MAHARASHTRA_ROUTES.length);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  // Reload and play video smoothly when corridor changes
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
      videoRef.current.play().catch(() => {});
    }
  }, [activeIdx]);

  const current = MAHARASHTRA_ROUTES[activeIdx];

  return (
    <section className="relative py-12 md:py-16 overflow-hidden bg-slate-950 border-y border-slate-800 text-white select-none">
      {/* Dynamic Ambient Background Glow */}
      <div className="absolute top-0 left-1/3 w-[50vw] h-[50vw] rounded-full bg-cyan-600/10 blur-[150px] pointer-events-none" />

      {/* ── CLEAN, UNCLUTTERED HEADER ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-6 relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-mono font-bold mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>DAILY FEATURED EXPEDITION CORRIDOR • LIVE 4K FOOTAGE</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-2">
            {current.name}
            <span className="text-sm font-normal text-amber-300 font-sans hidden sm:inline">
              ({current.marathi})
            </span>
          </h2>

          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-world road footage dynamically changing every day and cycling through Maharashtra &amp; India's premier travel routes.
          </p>
        </div>

        {/* Minimalist Live Telemetry Pill */}
        <div className="flex items-center gap-3">
          <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-2xl px-4 py-2 flex items-center gap-4 text-xs font-mono">
            <div>
              <span className="text-[9px] text-slate-400 uppercase block font-bold">Corridor Alt</span>
              <span className="text-cyan-300 font-bold">{current.elevation}</span>
            </div>
            <div className="w-px h-6 bg-slate-800" />
            <div>
              <span className="text-[9px] text-slate-400 uppercase block font-bold">Atmosphere</span>
              <span className="text-emerald-400 font-bold">{current.weather}</span>
            </div>
          </div>

          {onReplayIntro && (
            <button
              onClick={onReplayIntro}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-xs font-bold bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-300 transition"
            >
              <FaCompass />
              <span>Launch HUD</span>
            </button>
          )}
        </div>
      </div>

      {/* ── CINEMATIC FULL-WIDTH REAL-WORLD VIDEO STREAM ── */}
      <div className="relative w-full h-80 sm:h-96 lg:h-[440px] overflow-hidden border-y border-white/10 shadow-2xl bg-black">
        {/* Real-World Video Footage Stream */}
        <video
          ref={videoRef}
          key={current.videoUrl}
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover object-center filter brightness-90 contrast-105 transition-all duration-1000 scale-100"
        >
          <source src={current.videoUrl} type="video/webm" />
          Your browser does not support HTML5 video.
        </video>

        {/* Cinematic Scrim & Vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-slate-950/60 pointer-events-none" />

        {/* ── COCKPIT TELEMETRY & FLEET CRUISE OVERLAY ── */}
        <div className="relative z-10 w-full h-full flex flex-col justify-between p-4 sm:p-8 pointer-events-none">
          {/* Top Real-World Status Bar */}
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-slate-900/85 backdrop-blur-xl border border-white/15 shadow-xl">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <div>
                <span className="text-[10px] font-mono text-cyan-300 font-bold block uppercase tracking-wider">
                  {current.badge}
                </span>
                <span className="text-xs font-mono text-white font-bold">{current.coords}</span>
              </div>
            </div>

            {/* Auto-Cycling Route Index */}
            <div className="bg-slate-900/85 backdrop-blur-xl border border-white/15 px-3 py-1.5 rounded-2xl font-mono text-xs text-white flex items-center gap-2 shadow-xl">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              <span>EXPEDITION 0{activeIdx + 1} / 0{MAHARASHTRA_ROUTES.length}</span>
            </div>
          </div>

          {/* Bottom Dual-Vision Transit Fleet Lane */}
          <div className="relative w-full h-24 overflow-visible">
            {/* Luminous Center Guidance Track (Cyan) */}
            <div
              className="absolute bottom-6 left-0 right-0 h-[2px] bg-cyan-400/80 shadow-[0_0_12px_#38bdf8] animate-road-dash"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, #38bdf8 0px, #38bdf8 35px, transparent 35px, transparent 70px)",
                backgroundSize: "70px 100%",
              }}
            />

            {/* Cruising Sleek Vehicles across the real video road */}
            <div className="relative w-full h-full flex items-end">
              <div className="absolute bottom-2 left-6 sm:left-14 w-44 sm:w-52">
                <TravelBus lightOn={true} />
              </div>
              <div className="absolute bottom-3 left-48 sm:left-72 w-20">
                <AdventureBike lightOn={true} />
              </div>
              <div className="absolute bottom-2 right-12 sm:right-28 w-36 hidden md:block">
                <ExpeditionSUV lightOn={true} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── AUTO-CYCLING PROGRESS BAR & STATUS ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Passive Dynamic Route Status Segments (No manual option buttons) */}
        <div className="flex items-center gap-2">
          {MAHARASHTRA_ROUTES.map((corridor, idx) => (
            <div
              key={corridor.id}
              className={`h-2 rounded-full transition-all duration-700 ${
                idx === activeIdx
                  ? "w-10 bg-gradient-to-r from-cyan-400 to-blue-500 shadow-[0_0_12px_#38bdf8]"
                  : "w-2.5 bg-slate-800"
              }`}
              title={corridor.name}
            />
          ))}
          <span className="text-[11px] font-mono text-cyan-300 ml-2 font-semibold">
            {current.dayLabel}
          </span>
        </div>

        {/* Auto-Cycle Live Status */}
        <div className="text-[11px] font-mono text-slate-400 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>AUTO-ROTATING DAILY &amp; EVERY VISIT • SEAMLESS 4K FEED</span>
        </div>
      </div>
    </section>
  );
}

export default memo(InteractiveRoadHighway);
