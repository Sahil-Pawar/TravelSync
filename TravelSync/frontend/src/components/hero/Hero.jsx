import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Container } from "../ui";
import { FaCompass, FaStar, FaPlane, FaUsers, FaArrowRight, FaBus, FaMagic, FaMapMarkerAlt } from "react-icons/fa";
import { useTranslation } from "react-i18next";

import { MAHARASHTRA_ROUTES, getDynamicRouteIndex } from "../../constants/maharashtraRoutes";

function Hero({ onReplayIntro }) {
  const token = localStorage.getItem("token");
  const { t } = useTranslation();

  // Dynamic route index: changes every time the page is opened/refreshed & rotates daily
  const [activeSlide, setActiveSlide] = useState(() => getDynamicRouteIndex(MAHARASHTRA_ROUTES.length));
  const videoRef = useRef(null);

  // Automatically cycle through Maharashtra scenic videos every 7.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % MAHARASHTRA_ROUTES.length);
    }, 7500);
    return () => clearInterval(timer);
  }, []);

  // Reload and play video when active destination changes
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
      videoRef.current.play().catch(() => {});
    }
  }, [activeSlide]);

  const current = MAHARASHTRA_ROUTES[activeSlide];

  return (
    <section className="relative py-12 md:py-20 overflow-hidden bg-gradient-to-b from-[#EDF6F9] via-[#F8FAFC] to-[#F8FAFC]">
      {/* Ambient Ocean & Coral Mesh Orbs */}
      <div className="absolute -top-[20%] -left-[10%] w-[50vw] h-[50vw] rounded-full bg-[radial-gradient(circle,rgba(23,107,135,0.12)_0%,transparent_70%)] blur-3xl pointer-events-none" />
      <div className="absolute top-[25%] -right-[15%] w-[45vw] h-[45vw] rounded-full bg-[radial-gradient(circle,rgba(255,138,101,0.1)_0%,transparent_70%)] blur-3xl pointer-events-none" />

      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center relative z-10">
          {/* Left Column (6 cols) */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50/90 border border-blue-200/70 text-blue-700 text-xs font-extrabold shadow-xs tracking-wide">
                <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                <span>✨ {t('landing.hero_badge', 'India & World Smart Travel Co-pilot')}</span>
              </div>

              <Link
                to="/ai-planner"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-50 to-indigo-50 border border-amber-300/70 text-indigo-900 text-xs font-black shadow-xs hover:scale-105 transition"
              >
                <FaMagic className="text-amber-500 animate-spin" style={{ animationDuration: "5s" }} />
                <span>Smart Trip Architect</span>
              </Link>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.15] tracking-tight text-slate-900">
              {t('landing.hero_title', 'Sync Family & Group Trips Seamlessly')}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed mx-auto lg:mx-0">
              {t('landing.hero_subtitle', 'Instant itinerary builder, live GPS travel companion, smart expense splitting, and shared family photo vault — built for unforgettable adventures.')}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <Link
                to={token ? "/dashboard" : "/register"}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-[#176B87] hover:bg-[#12566D] text-white px-7 py-3.5 rounded-xl font-bold text-center shadow-lg shadow-[#176B87]/25 transition active:scale-[0.98]"
              >
                <span>{token ? t('nav.dashboard', 'Go to Dashboard') : t('landing.start_planning', 'Start Planning Free')}</span>
                <FaArrowRight className="text-xs" />
              </Link>

              <Link
                to="/ai-planner"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#FFF1EC] hover:bg-[#FFE3D8] text-[#D95B34] border border-[#FF8A65]/35 px-6 py-3.5 rounded-xl font-bold shadow-xs transition"
              >
                <FaMagic className="text-[#FF8A65]" />
                <span>AI Trip Planner</span>
              </Link>

              {onReplayIntro && (
                <button
                  onClick={onReplayIntro}
                  className="w-full sm:w-auto px-5 py-3.5 rounded-2xl font-bold text-slate-700 bg-white/90 hover:bg-white border border-gray-200 shadow-sm hover:shadow-md transition text-center inline-flex items-center justify-center gap-2"
                >
                  <FaBus className="text-blue-600 text-xs" />
                  <span>Road Intro</span>
                </button>
              )}
            </div>

            {/* Live Metrics Showcase */}
            <div className="grid grid-cols-3 gap-3 sm:gap-6 pt-6 border-t border-slate-200/70">
              <div className="glass-card p-3.5 rounded-2xl text-center lg:text-left">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#176B87]">10K+</h2>
                <p className="text-[#5B7083] text-xs font-semibold mt-0.5">{t('dashboard.total_trips', 'Trips Planned')}</p>
              </div>

              <div className="glass-card p-3.5 rounded-2xl text-center lg:text-left">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#172B3A]">500+</h2>
                <p className="text-[#5B7083] text-xs font-semibold mt-0.5">Destinations</p>
              </div>

              <div className="glass-card p-3.5 rounded-2xl text-center lg:text-left">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#FF8A65]">99%</h2>
                <p className="text-[#5B7083] text-xs font-semibold mt-0.5">Happy Travelers</p>
              </div>
            </div>
          </div>

          {/* Right Column (6 cols): Living Real-World Video Portal */}
          <div className="lg:col-span-6 flex justify-center relative">
            <div className="relative w-full max-w-lg">
              {/* Glowing Background aura */}
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/25 to-cyan-400/25 rounded-[36px] blur-3xl transform scale-105 pointer-events-none" />

              {/* Main Living Real-World Video Card */}
              <div className="relative z-10 w-full h-[380px] sm:h-[440px] rounded-[36px] overflow-hidden shadow-2xl border-2 border-white/80 bg-slate-950 flex flex-col justify-between p-5 sm:p-6 group">
                {/* Background Video with subtle zoom & cross-fade */}
                <video
                  ref={videoRef}
                  key={current.videoUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="absolute inset-0 w-full h-full object-cover filter brightness-[0.85] contrast-[1.05] transition-all duration-1000 scale-100 group-hover:scale-105"
                >
                  <source src={current.videoUrl} type="video/webm" />
                </video>

                {/* Scrim Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-slate-950/60 pointer-events-none" />

                {/* Top Telemetry Header inside Video Portal */}
                <div className="relative z-20 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                    <span className="text-[11px] font-mono font-bold text-white bg-black/50 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
                      LIVE EXPEDITION STREAM
                    </span>
                  </div>

                  {/* Dynamic Route Indicator */}
                  <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/80 backdrop-blur-md px-2.5 py-1 rounded-full border border-cyan-400/30">
                    EXPEDITION 0{activeSlide + 1} / 0{MAHARASHTRA_ROUTES.length}
                  </span>
                </div>

                {/* Floating Highlight Card on Video */}
                <div className="relative z-20 space-y-2">
                  <div className="bg-slate-900/80 backdrop-blur-xl p-3.5 rounded-2xl shadow-xl border border-white/20 flex items-center gap-3 animate-float-slow">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-lg border border-emerald-400/30">
                      ✓
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">{current.corridorName}</p>
                      <p className="text-[10px] text-slate-300 font-mono">GPS: {current.coords} • {current.speed}</p>
                    </div>
                  </div>
                </div>

                {/* Bottom Video Destination Description & Auto-progress */}
                <div className="relative z-20 space-y-2 text-white">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-extrabold uppercase text-amber-300 bg-amber-950/80 backdrop-blur px-2.5 py-0.5 rounded-full border border-amber-400/30">
                      {current.badge}
                    </span>
                    <span className="text-xs font-bold text-white/90">
                      {current.marathi}
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-black text-white leading-tight">
                    {current.name}
                  </h3>

                  <p className="text-xs text-slate-300 line-clamp-1">
                    {current.tagline} • Elevation: {current.elevation}
                  </p>

                  {/* Progress Line for Next Automatic Slide */}
                  <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden mt-2">
                    <div
                      key={activeSlide}
                      className="h-full bg-gradient-to-r from-cyan-400 via-amber-300 to-emerald-400 animate-shimmer-sweep"
                      style={{ width: "100%" }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default Hero;