import { Link } from "react-router-dom";
import { FaCompass, FaArrowRight, FaGlobe, FaBus, FaMagic } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";

function Navbar({ onReplayIntro }) {
  const token = localStorage.getItem("token");
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const nextLang = i18n.language === 'en' ? 'mr' : 'en';
    i18n.changeLanguage(nextLang);
    toast.success(nextLang === 'mr' ? "भाषा मराठीवर बदलली! 🚩" : "Language switched to English! 🌐");
  };

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-2xl border-b border-white/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.04)] select-none">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-3 group"
        >
          <div className="relative w-10 h-10 rounded-2xl bg-[#176B87] text-white flex items-center justify-center text-xl shadow-md shadow-[#176B87]/25 group-hover:scale-105 transition-transform duration-300">
            <FaCompass className="group-hover:rotate-45 transition-transform duration-500" />
            <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#FF8A65] border-2 border-white" />
          </div>
          <div>
            <span className="text-2xl font-extrabold text-[#172B3A] tracking-tight">
              {t('common.app_name', 'TravelSync')}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <ul className="hidden lg:flex items-center gap-7 font-semibold text-sm text-slate-600">
          <li>
            <Link to="/" className="hover:text-blue-600 transition">
              {t('nav.dashboard', 'Home')}
            </Link>
          </li>
          <li>
            <Link
              to="/ai-planner"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFF1EC] border border-[#FF8A65]/30 text-[#D95B34] font-bold hover:bg-[#FFE4DA] transition"
            >
              <FaMagic className="text-[#FF8A65] text-xs" />
              <span>AI Planner</span>
            </Link>
          </li>
          <li>
            <a href="#features" className="hover:text-blue-600 transition">
              {t('landing.features_badge', 'Features')}
            </a>
          </li>
          <li>
            <a href="#destinations" className="hover:text-blue-600 transition">
              {t('landing.destinations_badge', 'Destinations')}
            </a>
          </li>
        </ul>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Replay Road Animation Button */}
          {onReplayIntro && (
            <button
              onClick={onReplayIntro}
              title="Watch Road Vehicles Animation"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-600 text-xs font-bold transition border border-slate-200"
            >
              <FaBus className="text-blue-600 text-xs" />
              <span>Road Intro</span>
            </button>
          )}

          {/* Language Toggle Pill */}
          <button
            onClick={toggleLanguage}
            aria-label="Toggle Language"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-600 text-xs font-bold transition border border-slate-200"
            title="Switch Language / भाषा बदला"
          >
            <FaGlobe className="text-blue-600 text-xs" />
            <span>{i18n.language === 'en' ? 'मराठी' : 'EN'}</span>
          </button>

          {token ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 bg-[#176B87] hover:bg-[#12566D] text-white px-4 sm:px-5 py-2.5 rounded-xl font-bold text-sm shadow-md shadow-[#176B87]/20 transition active:scale-[0.98]"
            >
              <span>{t('nav.dashboard', 'Dashboard')}</span>
              <FaArrowRight className="text-xs" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="text-[#172B3A] hover:text-[#176B87] font-bold text-xs sm:text-sm px-2.5 sm:px-3.5 py-2.5 transition"
              >
                {t('common.login', 'Log In')}
              </Link>
              <Link
                to="/register"
                className="bg-[#176B87] hover:bg-[#12566D] text-white px-3.5 sm:px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md shadow-[#176B87]/20 transition active:scale-[0.98]"
              >
                {t('landing.start_planning', 'Get Started')}
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;