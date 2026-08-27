import { useState, useEffect } from "react";
import { FaCompass, FaMapMarkedAlt, FaUsers, FaStar, FaShieldAlt, FaPlane } from "react-icons/fa";
import AnimatedTravelBackdrop from "../components/common/AnimatedTravelBackdrop";
import { useTranslation } from "react-i18next";
import { FaGlobe } from "react-icons/fa";
const MAHARASHTRA_DESTINATIONS = [
  {
    name: "Lonavala & Sahyadri",
    marathi: "लोणावळ – सह्याद्री",
    tagline: "Lush Monsoon Valleys, Tiger's Leap & Waterfalls",
    badge: "🏔️ Sahyadri Western Ghats",
    image: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=1400&auto=format&fit=crop&q=85",
  },
  {
    name: "Mahabaleshwar",
    marathi: "महाबळेश्वर",
    tagline: "Strawberry Valleys, Arthur's Seat & Venna Lake",
    badge: "🍓 Hill Queen of Maharashtra",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1400&auto=format&fit=crop&q=85",
  },
  {
    name: "Alibaug & Konkan",
    marathi: "अलिबाग – कोकण",
    tagline: "Golden Sands, Murud Janjira Fort & Coastal Breezes",
    badge: "🏖️ Konkan Coastline",
    image: "https://images.unsplash.com/photo-1614082242765-7c98ca0f3df3?w=1400&auto=format&fit=crop&q=85",
  },
  {
    name: "Ellora Caves",
    marathi: "वेरूळ लेणी",
    tagline: "Monolithic Kailasa Temple & UNESCO Heritage",
    badge: "🏛️ Chh. Sambhajinagar Heritage",
    image: "https://images.unsplash.com/photo-1600100397608-f010f443cf30?w=1400&auto=format&fit=crop&q=85",
  },
];

function AuthLayout({ children }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === 'en' ? 'mr' : 'en');
  };

  // Auto cycle scenic destinations every 6.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % MAHARASHTRA_DESTINATIONS.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const current = MAHARASHTRA_DESTINATIONS[activeSlide];

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 relative bg-slate-900 overflow-x-hidden select-none font-sans">
      {/* Living Ambient Animated Canvas */}
      <AnimatedTravelBackdrop />

      {/* ========================================================= */}
      {/* 📱 MOBILE / TABLET VIEW: Top Cinematic Maharashtra Banner */}
      {/* ========================================================= */}
      <div className="lg:hidden w-full relative z-10 flex flex-col">
        {/* Banner Container */}
        <div className="relative h-64 sm:h-72 w-full overflow-hidden rounded-b-[36px] shadow-2xl border-b border-white/20 p-5 sm:p-7 flex flex-col justify-between">
          {/* Background Images with cross-fade */}
          {MAHARASHTRA_DESTINATIONS.map((dest, idx) => (
            <div
              key={dest.name}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                idx === activeSlide ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            >
              <img
                src={dest.image}
                alt={dest.name}
                className={`w-full h-full object-cover transform transition-transform duration-[7000ms] ease-out ${
                  idx === activeSlide ? "scale-110" : "scale-100"
                }`}
              />
            </div>
          ))}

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
                <span>{i18n.language === 'en' ? 'मराठी' : 'English'}</span>
              </button>
              {/* Quick Live Pill */}
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/15 text-[11px] text-emerald-300 font-bold hidden sm:flex">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                <span>Live Sync</span>
              </div>
            </div>
          </div>

          {/* Mobile Destination Switcher Pills */}
          <div className="relative z-10 overflow-x-auto no-scrollbar flex items-center gap-1.5 py-1">
            {MAHARASHTRA_DESTINATIONS.map((dest, idx) => (
              <button
                key={dest.name}
                onClick={() => setActiveSlide(idx)}
                className={`text-[11px] px-3 py-1 rounded-full transition-all font-semibold whitespace-nowrap ${
                  idx === activeSlide
                    ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md font-bold scale-105"
                    : "bg-black/30 backdrop-blur-md text-white/80 hover:text-white border border-white/10"
                }`}
              >
                {dest.badge.split(" ")[0]} {dest.name.split(" ")[0]}
              </button>
            ))}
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
      <div className="hidden lg:flex lg:col-span-7 relative flex-col justify-between p-10 xl:p-14 overflow-hidden z-10 m-3 rounded-[32px] shadow-2xl border border-white/10">
        {/* Background Scenic Image with Ken Burns Zoom & Fade */}
        {MAHARASHTRA_DESTINATIONS.map((dest, idx) => (
          <div
            key={dest.name}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              idx === activeSlide ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            <img
              src={dest.image}
              alt={dest.name}
              className={`w-full h-full object-cover transform transition-transform duration-[7000ms] ease-out ${
                idx === activeSlide ? "scale-110" : "scale-100"
              }`}
            />
          </div>
        ))}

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
              <span>{i18n.language === 'en' ? 'मराठी' : 'English'}</span>
            </button>

            {/* Interactive Maharashtra Destination Switcher */}
            <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-md p-1.5 rounded-full border border-white/15">
              {MAHARASHTRA_DESTINATIONS.map((dest, idx) => (
                <button
                  key={dest.name}
                  onClick={() => setActiveSlide(idx)}
                  className={`text-xs px-3 py-1 rounded-full transition-all font-semibold ${
                    idx === activeSlide
                      ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md font-bold scale-105"
                      : "text-white/70 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {dest.badge.split(" ")[0]} {dest.name.split(" ")[0]}
                </button>
              ))}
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
                <p className="text-xs font-bold text-white">Pune ➔ Mahabaleshwar Squad Sync</p>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              </div>
              <p className="text-[11px] text-slate-300">Vehicle: Innova Car Rental • Ramesh Driver</p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="p-3.5 rounded-2xl bg-slate-900/65 backdrop-blur-xl border border-white/20 text-white shadow-2xl flex items-center gap-3.5 transform rotate-1 hover:rotate-0 transition-transform animate-float-reverse">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 flex items-center justify-center text-lg shadow-inner">
              <FaPlane />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Fair Group Expense Splitwise with UPI</p>
              <p className="text-[11px] text-slate-300">₹6,000 Ghat Toll &amp; Rental split into ₹1,500/share</p>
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
            Explore Maharashtra, <br />
            <span className="bg-gradient-to-r from-amber-300 via-orange-200 to-amber-100 bg-clip-text text-transparent">
              {current.tagline}
            </span>
          </h2>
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