import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../layouts/AuthLayout";
import { useTranslation } from "react-i18next";
import { loginUser } from "../../api/authApi";
import { soundFx } from "../../utils/soundEffects";
import {
  TravelBus,
  AdventureBike,
  CamperVan,
  ExpeditionSUV,
} from "../../components/common/TravelVehicles";
import toast from "react-hot-toast";
import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaSpinner,
  FaStar,
  FaCompass,
  FaRoad,
  FaCheckCircle,
} from "react-icons/fa";

const VEHICLE_OPTIONS = [
  { id: "car", label: "SUV", icon: "🚙", component: ExpeditionSUV },
  { id: "bike", label: "Bike", icon: "🏍️", component: AdventureBike },
  { id: "bus", label: "Bus", icon: "🚌", component: TravelBus },
  { id: "van", label: "Camper", icon: "🚐", component: CamperVan },
];

function Login() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState(
    () => localStorage.getItem("travelsync_user_vehicle") || "car"
  );
  const [isDeparting, setIsDeparting] = useState(false);
  const [departingUserName, setDepartingUserName] = useState("");
  const [speedometer, setSpeedometer] = useState(0);

  const [tollPhase, setTollPhase] = useState("idle"); // 'idle' | 'approach' | 'scanned' | 'gate_open' | 'zooming'

  // Speedometer progression during departure
  useEffect(() => {
    let speedInterval;
    if (isDeparting) {
      speedInterval = setInterval(() => {
        setSpeedometer((prev) => {
          if (prev >= 120) {
            clearInterval(speedInterval);
            return 120;
          }
          return prev + 12;
        });
      }, 70);
    }
    return () => clearInterval(speedInterval);
  }, [isDeparting]);

  const handleSelectVehicle = (vehId) => {
    setSelectedVehicle(vehId);
    localStorage.setItem("travelsync_user_vehicle", vehId);
    soundFx.playEngineRev();
  };

  const triggerDepartureSequence = (userName) => {
    setDepartingUserName(userName);
    setIsDeparting(true);
    setTollPhase("approach");
    soundFx.playEngineRev();

    // Stage 1: FASTag Reader scans and confirms with electronic beep
    setTimeout(() => {
      setTollPhase("scanned");
      soundFx.playFastagBeep();
    }, 450);

    // Stage 2: Mechanical barrier lifts up & green light fires
    setTimeout(() => {
      setTollPhase("gate_open");
      soundFx.playHorn();
    }, 850);

    // Stage 3: Vehicle surges forward onto the open expressway
    setTimeout(() => {
      setTollPhase("zooming");
      soundFx.playLaunchChime();
    }, 1300);

    // Stage 4: Smooth transition into Dashboard
    setTimeout(() => {
      navigate("/dashboard");
    }, 2150);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const cleanEmail = email.trim().toLowerCase();
      const response = await loginUser({
        email: cleanEmail,
        password,
      });

      if (!response.data?.success) {
        const msg = response.data?.message || t('auth.login_error', "Invalid email or password.");
        setError(msg);
        toast.error(msg);
        setLoading(false);
        return;
      }

      if (response.data?.token) {
        localStorage.setItem("token", response.data.token.trim());
      }
      localStorage.setItem("userEmail", cleanEmail);
      const displayName = response.data?.fullName || cleanEmail.split("@")[0];
      localStorage.setItem("userName", displayName);

      toast.success(t('auth.login_success', "Welcome back to TravelSync! 🚀"));
      triggerDepartureSequence(displayName);
    } catch (err) {
      console.error("Login error:", err);
      const msg =
        err.response?.data?.message ||
        "Unable to sign in right now. Please check your credentials and try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // 1-Click Quick Demo Login Helper
  const handleQuickDemo = (demoEmail, demoPass, name) => {
    soundFx.playClick();
    setEmail(demoEmail);
    setPassword(demoPass);
    setError("");
    toast.success(`Demo credentials loaded for ${name}! ✨`);
  };

  const ActiveVehicleComponent =
    VEHICLE_OPTIONS.find((v) => v.id === selectedVehicle)?.component || ExpeditionSUV;

  return (
    <AuthLayout>
      {/* ═══════════════════════════════════════════════════════════ */}
      {/* 🚀 MODERN COCKPIT DEPARTURE HUD & BIOMETRIC BOARDING PASS */}
      {/* ═══════════════════════════════════════════════════════════ */}
      {isDeparting && (
        <div className="fixed inset-0 z-[9999] bg-slate-950 flex flex-col items-center justify-between py-8 px-4 overflow-hidden select-none animate-departure-zoom">
          {/* Ambient Midnight Atmosphere & Cyber Cyan / Emerald Blur Orbs */}
          <div className="absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-indigo-950/80 via-slate-950 to-slate-950 pointer-events-none" />
          <div className="absolute top-1/4 -left-32 w-96 h-96 rounded-full bg-cyan-600/15 blur-[130px] pointer-events-none" />
          <div className="absolute top-1/4 -right-32 w-96 h-96 rounded-full bg-blue-600/15 blur-[130px] pointer-events-none" />

          {/* Hyper-Speed Atmospheric Streaks */}
          <div className="absolute inset-0 opacity-45 pointer-events-none">
            {[14, 30, 48, 66, 84].map((top, idx) => (
              <div
                key={idx}
                className="absolute h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent w-56 animate-speed-streak"
                style={{ top: `${top}%`, left: `${idx * 16}%`, animationDuration: "0.65s" }}
              />
            ))}
          </div>

          {/* Top Digital Boarding Pass & Telemetry Header */}
          <div className="relative z-30 w-full max-w-2xl bg-slate-900/90 backdrop-blur-2xl border border-cyan-500/40 rounded-3xl p-4 sm:p-5 shadow-[0_20px_50px_rgba(6,182,212,0.2)] text-white space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono tracking-widest text-cyan-300 uppercase">
              <span className="flex items-center gap-2 font-bold">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span>EXPEDITION DEPARTURE GATE • LANE 01</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200 border border-cyan-400/30 text-[10px] font-bold">
                CLEARANCE #TS-8849
              </span>
            </div>

            {/* Dynamic Electronic Telemetry Status Feed */}
            <div className="bg-black/90 rounded-2xl p-3 border border-slate-800 font-mono text-center">
              {tollPhase === "approach" && (
                <div className="text-cyan-400 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  <span>[ RFID SCANNING... VEHICLE TELEMETRY DETECTED ]</span>
                </div>
              )}
              {tollPhase === "scanned" && (
                <div className="text-emerald-300 text-xs sm:text-sm font-bold flex items-center justify-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>[ ✓ FASTag VERIFIED • CORRIDOR ACCESS AUTHORIZED ]</span>
                </div>
              )}
              {(tollPhase === "gate_open" || tollPhase === "zooming") && (
                <div className="text-emerald-400 text-xs sm:text-sm font-black flex items-center justify-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>[ 🟢 HYPER-CRUISE ENGAGED • WELCOME ABOARD, {departingUserName.toUpperCase()}! ]</span>
                </div>
              )}
            </div>
          </div>

          {/* Central Circular Speedometer & Real-Time G-Force Telemetry */}
          <div className="relative z-30 flex flex-col items-center justify-center text-center space-y-4 my-auto">
            {/* Speedometer Capsule */}
            <div className="inline-flex items-center gap-7 px-8 py-3.5 rounded-3xl bg-slate-900/90 backdrop-blur-2xl border border-cyan-500/30 shadow-[0_15px_40px_rgba(0,0,0,0.5)]">
              <div>
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block">
                  Ground Velocity
                </span>
                <span className="text-4xl font-black text-cyan-400 font-mono tracking-tight">
                  {speedometer} <span className="text-xs text-slate-400 font-normal">KM/H</span>
                </span>
              </div>
              <div className="h-10 w-px bg-slate-800" />
              <div>
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block">
                  Corridor Lock
                </span>
                <span className="text-sm font-black text-emerald-400 font-mono flex items-center gap-1.5 mt-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  {tollPhase === "zooming" ? "Cruising to Dashboard" : "Telemetry Authorized"}
                </span>
              </div>
            </div>

            {/* Futuristic Boarding Clearance Hologram */}
            {(tollPhase === "gate_open" || tollPhase === "zooming") && (
              <div className="animate-stamp-hit inline-flex flex-col items-center justify-center p-3.5 px-6 rounded-2xl border border-cyan-400/80 bg-cyan-950/40 text-cyan-300 shadow-[0_0_30px_rgba(6,182,212,0.3)]">
                <span className="text-[10px] font-mono font-black tracking-widest uppercase">★ TRAVELSYNC EXPEDITION ★</span>
                <span className="text-sm sm:text-base font-black text-white">DEPARTURE AUTHORIZED 🚀</span>
                <span className="text-[10px] font-mono text-cyan-400">OPERATOR: {departingUserName} • GNSS VERIFIED</span>
              </div>
            )}
          </div>

          {/* ═══════════════════════════════════════════════════════════ */}
          {/* HIGH-TECH FIBER-OPTIC RUNWAY & VEHICLE ACCELERATION       */}
          {/* ═══════════════════════════════════════════════════════════ */}
          <div className="relative z-20 w-full max-w-4xl h-44 flex flex-col justify-end">
            
            {/* The Driving Vehicle speeding smoothly */}
            <div className="relative w-full h-24 overflow-visible z-25">
              <div
                className={`absolute bottom-0 w-44 sm:w-56 transition-all duration-1000 ${
                  tollPhase === "zooming"
                    ? "animate-departure-drive"
                    : tollPhase === "gate_open"
                    ? "left-28 sm:left-44"
                    : "left-6 sm:left-16"
                }`}
              >
                <ActiveVehicleComponent lightOn={true} />
              </div>
            </div>

            {/* Glowing Fiber-Optic Runway Track */}
            <div className="relative h-14 w-full bg-gradient-to-b from-slate-900 to-black border-t-2 border-cyan-500/80 shadow-[0_0_35px_rgba(6,182,212,0.35)] rounded-t-2xl">
              {/* Upper Luminous Cyan Guide Track */}
              <div className="absolute top-1 left-0 right-0 h-0.5 bg-cyan-400/60 shadow-[0_0_8px_#38bdf8]" />

              {/* Center Fiber-Optic Dashed Track */}
              <div
                className={`absolute top-1/2 left-0 right-0 h-1 -translate-y-1/2 ${
                  tollPhase === "zooming" ? "animate-road-dash-fast" : "animate-road-dash"
                }`}
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, #38bdf8 0px, #38bdf8 35px, transparent 35px, transparent 70px)",
                  backgroundSize: "70px 100%",
                }}
              />

              {/* Bottom Emerald Guide Track */}
              <div className="absolute bottom-1 left-0 right-0 h-0.5 bg-emerald-400/60 shadow-[0_0_8px_#34d399]" />
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* 🌟 MAIN MODERN LOGIN CARD */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <div className="bg-white/95 lg:bg-white/90 backdrop-blur-2xl rounded-[32px] shadow-[0_25px_60px_-15px_rgba(15,23,42,0.3)] border border-white/80 p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-300 space-y-5 overflow-hidden">
        
        {/* ── EXPEDITION RIDE & FLEET SELECTOR ── */}
        <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 p-3 shadow-inner">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase text-slate-400 px-1 pb-2">
            <span className="flex items-center gap-1.5 text-cyan-400 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              <span>Expedition Transit Spec:</span>
            </span>
            <span className="text-[9px] px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 font-mono font-bold border border-cyan-400/30">
              FASTAG LINKED
            </span>
          </div>

          {/* Vehicle selector pills */}
          <div className="grid grid-cols-4 gap-1.5 pb-2">
            {VEHICLE_OPTIONS.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => handleSelectVehicle(v.id)}
                className={`py-1.5 px-1.5 rounded-xl text-xs font-bold transition flex flex-col items-center justify-center gap-0.5 border ${
                  selectedVehicle === v.id
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-400 shadow-md shadow-blue-500/30 scale-[1.02]"
                    : "bg-slate-900/90 text-slate-400 border-slate-800 hover:text-white hover:bg-slate-800"
                }`}
                title={`Select ${v.label}`}
              >
                <span className="text-sm">{v.icon}</span>
                <span className="text-[10px] font-bold">{v.label}</span>
              </button>
            ))}
          </div>

          {/* Micro Telemetry Runway Preview */}
          <div className="relative h-12 w-full bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-between px-3">
            {/* Fiber Optic Center Track */}
            <div
              className="absolute top-1/2 left-0 right-0 h-[1.5px] -translate-y-1/2 animate-road-dash"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, #38bdf8 0px, #38bdf8 25px, transparent 25px, transparent 50px)",
                backgroundSize: "50px 100%",
              }}
            />

            {/* Active Silhouette Transit Vehicle */}
            <div className="relative z-10 w-28 sm:w-32 -mb-1">
              <ActiveVehicleComponent lightOn={true} />
            </div>

            {/* Telemetry Badge */}
            <div className="relative z-10 text-[9px] font-mono text-cyan-300 bg-slate-950/80 px-2 py-0.5 rounded border border-cyan-400/20">
              GPS LOCKED • 100%
            </div>
          </div>
        </div>

        {/* Header Badge & Title */}
        <div className="text-center space-y-1.5 pt-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/60 text-blue-700 text-xs font-bold shadow-xs">
            <FaStar className="text-amber-500 text-[10px]" />
            <span>{t('auth.tagline', 'Family & Group Travel Platform')}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {t('auth.login_title', 'Welcome Back 👋')}
          </h1>

          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            {t('auth.login_subtitle', 'Sign in to organize family vacations, split expenses, and share journey itineraries.')}
          </p>
        </div>

        {/* 1-Click Demo Login Helpers */}
        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider px-1">
            <span>⚡ {t('auth.one_click_login', '1-Click Demo Login')}:</span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleQuickDemo("sahil@travelsync.com", "password123", "Sahil")}
              className="flex-1 text-xs py-2 px-2.5 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-slate-700 font-bold transition shadow-xs flex items-center justify-center gap-1.5 hover:scale-[1.02] active:scale-95"
            >
              👑 Sahil ({t('auth.leader', 'Trip Leader')})
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo("priya@travelsync.com", "password123", "Priya")}
              className="flex-1 text-xs py-2 px-2.5 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-slate-700 font-bold transition shadow-xs flex items-center justify-center gap-1.5 hover:scale-[1.02] active:scale-95"
            >
              🎒 Priya ({t('auth.explorer', 'Explorer')})
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-600 font-semibold animate-in fade-in">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
              {t('auth.email', 'Email Address')}
            </label>
            <div className="relative group">
              <FaEnvelope className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-blue-600 text-sm transition" />
              <input
                type="email"
                required
                placeholder={t('auth.email_placeholder', 'name@example.com')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-slate-200 rounded-2xl p-3 pl-11 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition shadow-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
              {t('auth.password', 'Password')}
            </label>
            <div className="relative group">
              <FaLock className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-blue-600 text-sm transition" />
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder={t('auth.password_placeholder', '••••••••')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-slate-200 rounded-2xl p-3 pl-11 pr-11 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition shadow-xs"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-3.5 text-slate-400 hover:text-slate-600 transition"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <div className="flex justify-between items-center text-xs pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" defaultChecked className="rounded text-blue-600" />
              <span className="text-slate-600 font-medium">Remember me</span>
            </label>
            <Link to="/forgot-password" className="text-blue-600 font-bold hover:underline">
              {t('auth.forgot_link', 'Forgot password?')}
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading || isDeparting}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-black text-sm shadow-xl shadow-blue-500/25 transition transform hover:scale-[1.01] active:scale-98 flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {loading ? (
              <FaSpinner className="animate-spin" />
            ) : (
              <span>{t('auth.sign_in_button', 'Sign In & Launch Journey')}</span>
            )}
            <FaArrowRight className="text-xs group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        {/* Footer */}
        <div className="text-center text-xs text-slate-500 border-t border-slate-100 pt-3">
          <span>{t('auth.no_account', "Don't have an account?")} </span>
          <Link to="/register" className="text-blue-600 font-bold hover:underline">
            {t('auth.sign_up_link', 'Sign up free')}
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}

export default Login;