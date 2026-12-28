import { useState, useEffect, useRef } from "react";
import { FaCompass, FaPlane } from "react-icons/fa";
import AnimatedTravelBackdrop from "../components/common/AnimatedTravelBackdrop";
import {
  TravelBus,
  AdventureBike,
  ExpeditionSUV,
} from "../components/common/TravelVehicles";
import { useTranslation } from "react-i18next";
import { FaGlobe } from "react-icons/fa";
import { MAHARASHTRA_ROUTES, getDynamicRouteIndex } from "../constants/maharashtraRoutes";

function AuthLayout({ children }) {
  // Changes every visit & aligned with daily schedule
  const [activeSlide, setActiveSlide] = useState(() => getDynamicRouteIndex(MAHARASHTRA_ROUTES.length));
  const { t, i18n } = useTranslation();
  const desktopVideoRef = useRef(null);
  const mobileVideoRef = useRef(null);

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === "en" ? "mr" : "en");
  };

  // Auto-cycle scenic Maharashtra videos every 7.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % MAHARASHTRA_ROUTES.length);
    }, 7500);
    return () => clearInterval(timer);
  }, []);

  // Reload video when destination changes
  useEffect(() => {
    if (desktopVideoRef.current) {
      desktopVideoRef.current.load();
      desktopVideoRef.current.play().catch(() => {});
    }
    if (mobileVideoRef.current) {
      mobileVideoRef.current.load();
      mobileVideoRef.current.play().catch(() => {});
    }
  }, [activeSlide]);

  const current = MAHARASHTRA_ROUTES[activeSlide];

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 relative bg-slate-900 overflow-x-hidden select-none font-sans">
      {/* Living Ambient Animated Canvas */}
      <AnimatedTravelBackdrop />

      {/* ========================================================= */}
      {/* 📱 MOBILE / TABLET VIEW: Top Real-World Video Banner      */}
      {/* ========================================================= */}
      <div className="lg:hidden w-full relative z-10 flex flex-col">
        {/* Banner Container */}
        <div className="relative h-64 sm:h-72 w-full overflow-hidden rounded-b-[36px] shadow-2xl border-b border-white/20 p-5 sm:p-7 flex flex-col justify-between bg-black">
          {/* Real-World Video Footage Stream */}
          <video
            ref={mobileVideoRef}
            key={current.videoUrl}
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover filter brightness-[0.75] contrast-[1.05]"
          >
            <source src={current.videoUrl} type="video/webm" />
          </video>

          {/* Scrim Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-slate-950/40 backdrop-blur-[0.5px]" />

          {/* Mobile Top Bar: Logo & Marathi Flag */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-xl text-white flex items-center justify-center text-xl shadow-lg border border-white/30">
                <FaCompass className="text-amber-400 transform rotate-12" />
              </div>
              <div>
                <span className="text-lg font-black text-white tracking-tight">
                  TravelSync
                </span>
                <span className="ml-1.5 text-[10px] px-2 py-0.5 rounded-full bg-amber-500/25 text-amber-300 font-bold border border-amber-300/30">
                  जय महाराष्ट्र 🚩
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={toggleLanguage}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/15 text-[11px] text-white font-bold hover:bg-white/20 transition-all"
              >
                <FaGlobe className="text-amber-300" />
                <span>{i18n.language === "en" ? "मराठी" : "English"}</span>
              </button>

              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/15 text-[11px] text-emerald-300 font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                <span>Live Feed</span>
              </div>
            </div>
          </div>

          {/* Mobile Passive Expedition Pill (No manual buttons) */}
          <div className="relative z-10 flex items-center gap-2">
            <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/80 backdrop-blur-md px-3 py-1 rounded-full border border-cyan-400/30 font-bold">
              {current.dayLabel} • EXPEDITION 0{activeSlide + 1}
            </span>
          </div>

          {/* Mobile Bottom Banner Text */}
          <div className="relative z-10 text-white space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300 bg-amber-950/70 backdrop-blur px-2.5 py-0.5 rounded-full border border-amber-400/30">
                {current.badge}
              </span>
              <span className="text-[11px] font-bold text-white/90">
                {current.marathi}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white leading-tight line-clamp-1">
              {current.tagline}
            </h2>
          </div>
        </div>

        {/* Mobile Form Container (Smooth Overlap Sheet) */}
        <div className="p-4 sm:p-6 -mt-6 relative z-20 flex justify-center">
          <div className="w-full max-w-md">
            {children}
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 💻 DESKTOP VIEW: Left Cinematic 7-Col Maharashtra Banner */}
      {/* ========================================================= */}
      <div className="hidden lg:flex lg:col-span-7 relative flex-col justify-between p-10 xl:p-14 overflow-hidden z-10 m-3 rounded-[32px] shadow-2xl border border-white/10 bg-black">
        {/* Real-World Video Footage Stream */}
        <video
          ref={desktopVideoRef}
          key={current.videoUrl}
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover filter brightness-[0.75] contrast-[1.05] transition-all duration-1000 scale-100"
        >
          <source src={current.videoUrl} type="video/webm" />
        </video>

        {/* Gradient Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-slate-950/30 backdrop-blur-[0.5px]" />

        {/* Top Header & Logo */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-xl text-white flex items-center justify-center text-2xl shadow-xl border border-white/30">
              <FaCompass className="text-amber-400 transform rotate-12" />
            </div>
            <div>
              <span className="text-2xl font-black text-white tracking-tight flex items-center gap-1.5">
                TravelSync <span className="text-xs px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 font-bold border border-amber-300/30">जय महाराष्ट्र 🚩</span>
              </span>
              <p className="text-[11px] font-bold text-amber-200 uppercase tracking-widest">
                Maharashtra &amp; India Travel Co-Pilot
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Language Toggle */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/15 text-xs text-white font-bold hover:bg-white/20 transition-all shadow-lg"
            >
              <FaGlobe className="text-amber-300" />
              <span>{i18n.language === "en" ? "मराठी" : "English"}</span>
            </button>

            {/* Passive Live Status Chip (No manual option buttons) */}
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-xs text-cyan-300 font-mono font-bold shadow-lg">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>EXPEDITION 0{activeSlide + 1} / 0{MAHARASHTRA_ROUTES.length}</span>
            </div>
          </div>
        </div>

        {/* Floating Live Activity Chips */}
        <div className="relative z-10 space-y-3.5 my-auto max-w-md">
          {/* Card 1 */}
          <div className="p-3.5 rounded-2xl bg-slate-900/65 backdrop-blur-xl border border-white/20 text-white shadow-2xl flex items-center gap-3.5 transform -rotate-1 hover:rotate-0 transition-transform animate-float-slow">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center text-lg shadow-inner">
              ✓
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold text-white">{current.corridorName}</p>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              </div>
              <p className="text-[11px] text-slate-300">GPS Locked: {current.coords} • Speed: {current.speed}</p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="p-3.5 rounded-2xl bg-slate-900/65 backdrop-blur-xl border border-white/20 text-white shadow-2xl flex items-center gap-3.5 transform rotate-1 hover:rotate-0 transition-transform animate-float-reverse">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 flex items-center justify-center text-lg shadow-inner">
              <FaPlane />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Daily Featured Route: {current.dayLabel}</p>
              <p className="text-[11px] text-slate-300">Alt: {current.elevation} • Weather: {current.weather}</p>
            </div>
          </div>
        </div>

        {/* Modern High-Tech Expressway Corridor & Telemetry HUD */}
        <div className="relative z-10 my-4 bg-slate-950/90 backdrop-blur-2xl rounded-3xl p-3.5 sm:p-4 border border-white/15 overflow-hidden shadow-2xl space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-mono text-cyan-300 pb-2 border-b border-white/10">
            <span className="flex items-center gap-2 font-bold tracking-wider uppercase">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span>{current.corridorName}</span>
            </span>
            <span className="text-white/60 font-mono text-[10px]">ALT: {current.elevation} • GPS LOCKED</span>
          </div>

          {/* Fiber-Optic Highway Surface with Cruising Vehicles */}
          <div className="relative h-20 w-full overflow-hidden flex items-end rounded-2xl border border-white/10 shadow-lg bg-slate-950">
            {/* Luminous Center Guidance Track (Cyan) */}
            <div
              className="absolute bottom-5 left-0 right-0 h-[2px] bg-cyan-400/80 shadow-[0_0_8px_#38bdf8] animate-road-dash z-10"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, #38bdf8 0px, #38bdf8 35px, transparent 35px, transparent 70px)",
                backgroundSize: "70px 100%",
              }}
            />

            {/* Cruising Fleet: Sleek Modern Bus, Adventure Bike & Expedition SUV */}
            <div className="relative w-full h-full flex items-end z-20">
              <div className="absolute -bottom-0.5 left-2 w-36">
                <TravelBus lightOn={true} />
              </div>
              <div className="absolute bottom-1 left-44 w-18">
                <AdventureBike lightOn={true} />
              </div>
              <div className="absolute -bottom-0.5 right-6 w-32 hidden xl:block">
                <ExpeditionSUV lightOn={true} />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Hero Description */}
        <div className="relative z-10 text-white space-y-2 max-w-lg">
          <div className="flex items-center gap-2">
            <span className="inline-block text-xs font-extrabold uppercase tracking-widest text-amber-300 bg-amber-950/60 backdrop-blur px-3 py-1 rounded-full border border-amber-400/30">
              {current.badge}
            </span>
            <span className="text-xs font-bold text-white/80">
              {current.marathi}
            </span>
          </div>
          <h2 className="text-3xl xl:text-4xl font-extrabold tracking-tight leading-tight">
            {current.name} <br />
            <span className="bg-gradient-to-r from-amber-300 via-orange-200 to-amber-100 bg-clip-text text-transparent text-xl sm:text-2xl block mt-1">
              {current.tagline}
            </span>
          </h2>

          {/* Auto-cycling Shimmer Progress */}
          <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden mt-2">
            <div
              key={activeSlide}
              className="h-full bg-gradient-to-r from-cyan-400 via-amber-300 to-emerald-400 animate-shimmer-sweep"
              style={{ width: "100%" }}
            />
          </div>
        </div>
      </div>

      {/* Desktop Right Column: Ultra-Modern Frosted Glass Form Container (5 Cols) */}
      <div className="hidden lg:flex lg:col-span-5 justify-center items-center p-4 sm:p-8 lg:p-10 relative z-10">
        <div className="w-full max-w-md">
          {children}
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;