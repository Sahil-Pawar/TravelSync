import { useState, useEffect, useRef } from "react";
import { TravelBus, AdventureBike, CamperVan, ExpeditionSUV } from "./TravelVehicles";
import { soundFx } from "../../utils/soundEffects";
import {
  FaVolumeMute,
  FaVolumeUp,
  FaBolt,
  FaArrowRight,
  FaCompass,
  FaSatellite,
  FaLocationArrow,
} from "react-icons/fa";

import { MAHARASHTRA_ROUTES, getDynamicRouteIndex } from "../../constants/maharashtraRoutes";

const WAYPOINTS = [
  { id: "bom", code: "BOM", name: "Mumbai Gateway", coords: "18.92° N, 72.83° E", alt: "14m" },
  { id: "lnv", code: "LNV", name: "Lonavala Ghats", coords: "18.75° N, 73.40° E", alt: "624m" },
  { id: "pun", code: "PUN", name: "Pune Expressway", coords: "18.52° N, 73.85° E", alt: "560m" },
  { id: "mah", code: "MAH", name: "Mahabaleshwar", coords: "17.92° N, 73.65° E", alt: "1,438m" },
];

export default function RoadJourneyIntro({ onComplete, forceShow = false }) {
  const currentRoute = MAHARASHTRA_ROUTES[getDynamicRouteIndex(MAHARASHTRA_ROUTES.length)];
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("Calibrating GNSS Satellite Telemetry...");
  const [activeWaypointIdx, setActiveWaypointIdx] = useState(0);
  const [isWarp, setIsWarp] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const timerRef = useRef(null);

  // Status milestones
  useEffect(() => {
    if (progress < 25) {
      setStatusText("Locking GNSS Satellites • Initializing Waypoint Mesh...");
      setActiveWaypointIdx(0);
    } else if (progress < 55) {
      setStatusText("Plotting Geodesic Route Vector • Sahyadri Western Ghats...");
      setActiveWaypointIdx(1);
    } else if (progress < 85) {
      setStatusText("Syncing Active Squad Telemetry & Shared Route HUD...");
      setActiveWaypointIdx(2);
    } else {
      setStatusText("Expedition Corridor Verified • Launching TravelSync...");
      setActiveWaypointIdx(3);
    }
  }, [progress]);

  // Smooth telemetry progression
  useEffect(() => {
    const intervalTime = isWarp ? 15 : 32;
    timerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timerRef.current);
          handleFinish();
          return 100;
        }
        return prev + 1;
      });
    }, intervalTime);

    return () => clearInterval(timerRef.current);
  }, [isWarp]);

  const handleFinish = () => {
    if (soundEnabled) soundFx.playLaunchChime();
    setIsExiting(true);
    setTimeout(() => {
      if (onComplete) onComplete();
    }, 650);
  };

  const handleSkip = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    handleFinish();
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundFx.setMuted(!next);
    if (next) {
      soundFx.playEngineRev();
    }
  };

  const toggleWarp = () => {
    setIsWarp((prev) => !prev);
    soundFx.playEngineRev();
  };

  const activeWaypoint = WAYPOINTS[activeWaypointIdx];

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden bg-slate-950 text-white transition-all duration-700 select-none ${
        isExiting ? "opacity-0 scale-105 pointer-events-none" : "opacity-100 scale-100"
      }`}
    >
      {/* ── TOP SATELLITE RADAR & TOPOGRAPHIC ROUTE HUD ── */}
      <div className="relative flex-1 w-full overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex flex-col justify-between p-4 sm:p-8">
        {/* Subtle Geodesic Grid Matrix */}
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(56, 189, 248, 0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.2) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        {/* Ambient Radial Telemetry Aura */}
        <div className="absolute top-1/4 left-1/3 w-[45vw] h-[45vw] rounded-full bg-cyan-600/10 blur-[130px] pointer-events-none" />
        <div className="absolute top-1/3 right-1/4 w-[35vw] h-[35vw] rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none" />

        {/* Top Control Bar & Brand */}
        <div className="relative z-30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-slate-900/90 border border-cyan-500/40 text-cyan-400 flex items-center justify-center text-xl shadow-[0_0_20px_rgba(6,182,212,0.25)]">
              <FaCompass className="animate-spin text-base" style={{ animationDuration: "14s" }} />
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
                TravelSync
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 font-mono font-bold border border-cyan-400/30">
                  EXPEDITION HUD
                </span>
              </span>
              <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                Real-Time Corridor Telemetry
              </span>
            </div>
          </div>

          {/* Interactive Action Badges */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Audio Toggle */}
            <button
              onClick={toggleSound}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition border ${
                soundEnabled
                  ? "bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.3)]"
                  : "bg-slate-900/80 border-slate-700/80 text-slate-400 hover:text-white"
              }`}
              title="Toggle Audio"
            >
              {soundEnabled ? <FaVolumeUp className="text-cyan-400" /> : <FaVolumeMute />}
              <span className="hidden sm:inline">{soundEnabled ? "Audio On" : "Muted"}</span>
            </button>

            {/* Warp Acceleration */}
            <button
              onClick={toggleWarp}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition border ${
                isWarp
                  ? "bg-rose-500/20 border-rose-400 text-rose-300 shadow-[0_0_20px_rgba(244,63,94,0.3)] animate-pulse"
                  : "bg-slate-900/80 border-slate-700/80 text-slate-300 hover:text-white"
              }`}
              title="Toggle Warp Speed"
            >
              <FaBolt className={isWarp ? "text-amber-400" : ""} />
              <span className="hidden sm:inline">{isWarp ? "Warp: 3.5x" : "Hyper-Cruise"}</span>
            </button>

            {/* Skip / Launch Web Button */}
            <button
              onClick={handleSkip}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white px-4 sm:px-5 py-2 rounded-xl font-bold text-xs sm:text-sm shadow-[0_0_25px_rgba(37,99,235,0.4)] transition transform hover:scale-105"
            >
              <span>Launch Dashboard</span>
              <FaArrowRight className="text-xs" />
            </button>
          </div>
        </div>

        {/* Center Modern Route Map & Telemetry Dashboard */}
        <div className="relative z-20 my-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-center max-w-6xl mx-auto w-full">
          {/* Holographic Route Elevation Profile (7 Cols) */}
          <div className="lg:col-span-7 bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-300 uppercase tracking-wider font-mono">
                <FaSatellite className="text-cyan-400 animate-pulse" />
                <span>NH 48 Sahyadri Trans-Corridor</span>
              </div>
              <div className="text-[11px] font-mono text-slate-400">
                ACTIVE WAYPOINT: <span className="text-white font-bold">{activeWaypoint.name}</span>
              </div>
            </div>

            {/* Dynamic Geodesic Route Vector Chart */}
            <div className="relative h-32 w-full flex items-center justify-center">
              <svg viewBox="0 0 600 120" className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="routeCurveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="50%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                </defs>

                {/* Elevation Baseline Grid Lines */}
                <line x1="20" y1="100" x2="580" y2="100" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                <line x1="20" y1="60" x2="580" y2="60" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="4 4" />
                <line x1="20" y1="20" x2="580" y2="20" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="4 4" />

                {/* Elevation Shaded Area */}
                <path
                  d="M 40 95 Q 180 85 240 45 T 420 50 T 560 15 L 560 100 L 40 100 Z"
                  fill="url(#routeCurveGrad)"
                  opacity="0.18"
                />

                {/* Animated Geodesic Route Line */}
                <path
                  d="M 40 95 Q 180 85 240 45 T 420 50 T 560 15"
                  fill="none"
                  stroke="url(#routeCurveGrad)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  className="animate-laser-pulse"
                />

                {/* Interactive Waypoint Nodes */}
                {[
                  { cx: 40, cy: 95, label: "BOM", alt: "14m" },
                  { cx: 240, cy: 45, label: "LNV", alt: "624m" },
                  { cx: 420, cy: 50, label: "PUN", alt: "560m" },
                  { cx: 560, cy: 15, label: "MAH", alt: "1438m" },
                ].map((pt, idx) => (
                  <g key={pt.label}>
                    <circle
                      cx={pt.cx}
                      cy={pt.cy}
                      r={activeWaypointIdx === idx ? 8 : 5}
                      fill={activeWaypointIdx === idx ? "#38bdf8" : "#0f172a"}
                      stroke={activeWaypointIdx === idx ? "#ffffff" : "#64748b"}
                      strokeWidth="2"
                    />
                    {activeWaypointIdx === idx && (
                      <circle
                        cx={pt.cx}
                        cy={pt.cy}
                        r="14"
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="1.5"
                        opacity="0.6"
                        className="animate-ping"
                      />
                    )}
                    <text
                      x={pt.cx}
                      y={pt.cy + 18}
                      fill="#cbd5e1"
                      fontSize="9"
                      fontWeight="bold"
                      textAnchor="middle"
                      fontFamily="monospace"
                    >
                      {pt.label}
                    </text>
                    <text
                      x={pt.cx}
                      y={pt.cy - 10}
                      fill="#94a3b8"
                      fontSize="8"
                      textAnchor="middle"
                      fontFamily="monospace"
                    >
                      {pt.alt}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            {/* Waypoint Status Chips */}
            <div className="grid grid-cols-4 gap-2 pt-2">
              {WAYPOINTS.map((wp, idx) => (
                <div
                  key={wp.code}
                  className={`p-2 rounded-xl border text-center transition-all ${
                    idx === activeWaypointIdx
                      ? "bg-cyan-500/15 border-cyan-400 text-white shadow-sm"
                      : "bg-slate-950/40 border-slate-800 text-slate-400"
                  }`}
                >
                  <span className="text-[10px] font-mono block text-cyan-300 font-bold">{wp.code}</span>
                  <span className="text-[11px] font-bold block truncate">{wp.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Real-Time Telemetry Matrix (5 Cols) */}
          <div className="lg:col-span-5 space-y-3">
            {/* Live GPS Coordinates Card */}
            <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl space-y-2">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">
                Active Telemetry Fix
              </span>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xl font-black font-mono text-white tracking-tight">
                    {activeWaypoint.coords}
                  </span>
                  <span className="block text-xs font-mono text-cyan-400 font-semibold mt-0.5">
                    Elevation: {activeWaypoint.alt} • HDOP 0.6m
                  </span>
                </div>
                <div className="w-10 h-10 rounded-2xl bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 flex items-center justify-center text-lg">
                  <FaLocationArrow className="transform -rotate-45" />
                </div>
              </div>
            </div>

            {/* Fleet Status Matrix */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl p-3.5">
                <span className="text-[10px] font-mono text-slate-400 uppercase block">GNSS Constellation</span>
                <span className="text-base font-black text-emerald-400 font-mono">14 Satellites (L1/L5)</span>
              </div>
              <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl p-3.5">
                <span className="text-[10px] font-mono text-slate-400 uppercase block">Squad Link</span>
                <span className="text-base font-black text-indigo-400 font-mono">4 Synchronized</span>
              </div>
            </div>
          </div>
        </div>

        {/* Micro coordinate ticker */}
        <div className="relative z-20 flex items-center justify-between text-[10px] font-mono text-slate-500 border-t border-slate-900 pt-2">
          <span>LAT: 18.5204° N • LON: 73.8567° E</span>
          <span className="text-cyan-400/80 font-bold">TRAVELSYNC REAL-TIME TELEMETRY ENGINE</span>
          <span>SYSTEM BEACON: ACTIVE</span>
        </div>
      </div>

      {/* ── HIGH-TECH SMART HIGHWAY WITH REAL-WORLD VIDEO STREAM ── */}
      <div className="relative w-full bg-slate-950 border-t border-slate-800">
        {/* Asphalt Highway with Luminous Fiber-Optic Guidance & Real-World Video Backdrop */}
        <div className="relative w-full h-36 sm:h-48 overflow-hidden shadow-2xl bg-black">
          {/* Real-World Video Footage Stream */}
          <div className="absolute inset-0 z-0">
            <video
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover object-center filter brightness-75 contrast-110"
            >
              <source src={currentRoute?.videoUrl || "/videos/highway-day.webm"} type="video/webm" />
            </video>
            {/* Cinematic Gradient Scrim */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-slate-950/70 pointer-events-none" />
          </div>

          {/* Fiber-Optic Road Dividing Track (Cyan) */}
          <div
            className={`absolute top-[30%] left-0 w-[200%] h-[2px] bg-cyan-400/80 shadow-[0_0_12px_#22d3ee] z-10 ${
              isWarp ? "animate-road-dash-fast" : "animate-road-dash"
            }`}
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, #38bdf8 0px, #38bdf8 40px, transparent 40px, transparent 80px)",
              backgroundSize: "80px 100%",
            }}
          />

          {/* Center Solar-Amber Median Strip */}
          <div className="absolute top-[62%] left-0 w-full h-[3px] bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.6)] z-10" />

          {/* Lower Fiber-Optic Road Dividing Track (Emerald) */}
          <div
            className={`absolute top-[86%] left-0 w-[200%] h-[2px] bg-emerald-400/70 shadow-[0_0_12px_#34d399] z-10 ${
              isWarp ? "animate-road-dash-fast" : "animate-road-dash"
            }`}
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, #10b981 0px, #10b981 40px, transparent 40px, transparent 80px)",
              backgroundSize: "80px 100%",
            }}
          />

          {/* Dynamic Modern Transit Convoy */}
          <div className="relative w-full h-full pointer-events-none">
            {/* Lane 1: Adventure Bike */}
            <div
              className="absolute top-[2%] transition-all duration-300"
              style={{
                left: `${Math.min(progress * 1.05 + 10, 80)}%`,
                width: "120px",
                maxWidth: "25vw",
              }}
            >
              <AdventureBike lightOn={true} />
            </div>

            {/* Lane 2: Luxury Coach */}
            <div
              className="absolute top-[22%] transition-all duration-300"
              style={{
                left: `${Math.max(5, Math.min(progress * 0.75 + 15, 62))}%`,
                width: "230px",
                maxWidth: "50vw",
              }}
            >
              <TravelBus lightOn={true} />
            </div>

            {/* Lane 3: Camper Tourer */}
            <div
              className="absolute top-[44%] transition-all duration-300"
              style={{
                left: `${Math.max(2, Math.min(progress * 0.5 + 2, 45))}%`,
                width: "160px",
                maxWidth: "35vw",
              }}
            >
              <CamperVan lightOn={true} />
            </div>

            {/* Lane 4: Overland Cruiser */}
            <div
              className="absolute top-[62%] transition-all duration-300"
              style={{
                left: `${Math.min(progress * 0.95 + 5, 75)}%`,
                width: "170px",
                maxWidth: "38vw",
              }}
            >
              <ExpeditionSUV lightOn={true} />
            </div>
          </div>
        </div>

        {/* Bottom Status & Laser Progress Bar */}
        <div className="bg-slate-950 p-4 sm:p-5 border-t border-slate-900">
          <div className="max-w-5xl mx-auto space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold font-mono">
              <div className="flex items-center gap-2 text-cyan-400">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span className="text-white font-sans font-extrabold">{statusText}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-slate-400">EXPEDITION CALIBRATION:</span>
                <span className="text-cyan-400 font-mono font-black text-sm">{progress}%</span>
              </div>
            </div>

            {/* Precision Laser Telemetry Progress Bar */}
            <div className="relative w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800 p-0.5 shadow-inner">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400 transition-all duration-150 ease-out relative shadow-[0_0_15px_rgba(6,182,212,0.8)]"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent animate-shimmer-sweep" />
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 pt-0.5">
              <span>GNSS: MULTI-CONSTELLATION LOCK</span>
              <span className="text-cyan-400 font-sans font-semibold">Ready for departure</span>
              <span>TELEMETRY SECURE • 256-BIT</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
