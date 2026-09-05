import { Link } from "react-router-dom";
import { FaCompass, FaArrowRight, FaGlobe } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";

function Navbar() {
  const token = localStorage.getItem("token");
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const nextLang = i18n.language === 'en' ? 'mr' : 'en';
    i18n.changeLanguage(nextLang);
    toast.success(nextLang === 'mr' ? "भाषा मराठीवर बदलली! 🚩" : "Language switched to English! 🌐");
  };

  return (
    <header className="sticky top-0 z-50 bg-white/85 backdrop-blur-2xl border-b border-white/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.04)]">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-3 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 text-white flex items-center justify-center text-xl shadow-md shadow-blue-500/25 group-hover:scale-105 transition-transform duration-300">
            <FaCompass className="group-hover:rotate-45 transition-transform duration-500" />
          </div>
          <div>
            <span className="text-2xl font-extrabold bg-gradient-to-r from-blue-700 via-indigo-600 to-cyan-600 bg-clip-text text-transparent tracking-tight">
              {t('common.app_name', 'TravelSync')}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <ul className="hidden md:flex items-center gap-8 font-semibold text-sm text-slate-600">
          <li>
            <Link to="/" className="hover:text-blue-600 transition">
              {t('nav.dashboard', 'Home')}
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
          <li>
            <Link to="/tourist" className="hover:text-blue-600 transition font-bold text-amber-600">
              {t('nav.tourist_portal', 'Family Travel Pass')}
            </Link>
          </li>
        </ul>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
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
              className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 sm:px-5 py-2.5 rounded-2xl font-bold text-sm shadow-md shadow-blue-500/20 transition transform hover:-translate-y-0.5"
            >
              <span>{t('nav.dashboard', 'Dashboard')}</span>
              <FaArrowRight className="text-xs" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="text-slate-700 hover:text-blue-600 font-bold text-xs sm:text-sm px-3 sm:px-4 py-2.5 transition"
              >
                {t('common.login', 'Log In')}
              </Link>
              <Link
                to="/register"
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 sm:px-5 py-2.5 rounded-2xl font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 transition transform hover:-translate-y-0.5"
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