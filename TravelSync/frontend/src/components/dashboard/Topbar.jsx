import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaBell, FaSearch, FaSignOutAlt, FaUser, FaChevronDown, FaUserPlus, FaCheckDouble, FaBars, FaGlobe } from "react-icons/fa";
import { useNotifications } from "../../context/NotificationContext";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";

function Topbar({ onOpenMobileMenu }) {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("User");
  const [userEmail, setUserEmail] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  
  const dropdownRef = useRef(null);
  const notifRef = useRef(null);

  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const nextLang = i18n.language === 'en' ? 'mr' : 'en';
    i18n.changeLanguage(nextLang);
    toast.success(nextLang === 'mr' ? "भाषा मराठीवर बदलली! 🚩" : "Language switched to English! 🌐");
  };

  useEffect(() => {
    const storedName = localStorage.getItem("userName");
    const storedEmail = localStorage.getItem("userEmail");
    if (storedName) setUserName(storedName);
    else if (storedEmail) setUserName(storedEmail.split("@")[0]);
    if (storedEmail) setUserEmail(storedEmail);
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userName");
    navigate("/login");
  };

  const handleSwitchAccount = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userName");
    navigate("/login");
  };

  const handleNotificationClick = (notif) => {
    if (!notif.read) {
      markAsRead(notif.id);
    }
    if (notif.tripId) {
      navigate(`/trip/${notif.tripId}`);
    }
    setNotifOpen(false);
  };

  return (
    <header className="relative z-50 bg-white/75 backdrop-blur-xl px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 flex justify-between items-center gap-4 rounded-3xl border border-white/80 shadow-[0_4px_24px_-2px_rgba(15,23,42,0.05)] transition-all">
      <div className="flex items-center gap-3">
        {/* Mobile Menu Button */}
        <button
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2.5 rounded-2xl bg-white/90 hover:bg-slate-100 text-slate-700 shadow-sm border border-gray-100 transition"
        >
          <FaBars className="text-base" />
        </button>

        <div>
          <h1 className="text-lg sm:text-2xl font-extrabold text-slate-800 leading-tight">
            {t('dashboard.title', 'Travel Dashboard')}
          </h1>
          <p className="text-gray-500 text-xs sm:text-sm mt-0.5 hidden xs:block sm:block">
            {t('dashboard.welcome_user', 'Welcome back')}, <span className="text-blue-600 font-bold capitalize">{userName}</span> 👋
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-4 w-full sm:w-auto justify-end">
        {/* Search */}
        <div className="relative hidden md:block">
          <FaSearch className="absolute left-4 top-3.5 text-gray-400 text-sm" />
          <input
            placeholder={t('nav.search_placeholder', "Search trips, itineraries, destinations...")}
            className="pl-11 pr-4 py-2.5 rounded-2xl bg-white/90 border border-gray-200/80 text-sm focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none w-60 shadow-sm transition"
          />
        </div>

        {/* Language Switcher Pill */}
        <button
          onClick={toggleLanguage}
          aria-label="Toggle Language"
          className="relative bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 p-2 sm:px-3.5 sm:py-2.5 rounded-2xl text-blue-700 border border-blue-200/70 shadow-sm transition flex items-center gap-2"
          title="Switch Language / भाषा बदला"
        >
          <FaGlobe className="text-sm sm:text-base text-blue-600" />
          <div className="hidden sm:flex items-center gap-1 text-xs font-black">
            <span className={i18n.language === 'en' ? 'text-blue-700 font-bold' : 'text-gray-400 font-normal'}>EN</span>
            <span className="text-gray-300">/</span>
            <span className={i18n.language === 'mr' ? 'text-blue-700 font-bold' : 'text-gray-400 font-normal'}>मराठी</span>
          </div>
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Notifications"
            className="relative bg-white/90 p-2 sm:p-3 rounded-2xl hover:bg-blue-50 text-slate-600 hover:text-blue-600 border border-gray-200/70 shadow-sm transition flex items-center justify-center"
          >
            <FaBell className="text-sm sm:text-base" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-[9px] font-bold text-white items-center justify-center border-2 border-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-[-60px] sm:right-0 top-14 w-72 sm:w-80 bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl border border-gray-100 z-50 overflow-hidden flex flex-col max-h-[400px] animate-in fade-in zoom-in-95 duration-200">
              <div className="px-5 py-3.5 border-b border-gray-100 flex justify-between items-center bg-slate-50/80">
                <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">{t('nav.notifications', 'Notifications')}</p>
                {unreadCount > 0 && (
                  <button
                    onClick={() => {
                      markAllAsRead();
                      setNotifOpen(false);
                    }}
                    className="text-[10px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                  >
                    <FaCheckDouble /> {t('nav.mark_all_read', 'Mark all read')}
                  </button>
                )}
              </div>
              <div className="overflow-y-auto flex-1 p-2 space-y-1">
                {notifications.length === 0 ? (
                  <p className="text-xs text-center text-gray-400 py-8 font-medium">{t('nav.no_notifications', 'No new notifications')}</p>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => handleNotificationClick(notif)}
                      className={`p-3 rounded-2xl cursor-pointer transition ${
                        notif.read ? "bg-white hover:bg-slate-50" : "bg-blue-50/60 border border-blue-100 hover:bg-blue-50"
                      }`}
                    >
                      <p className={`text-xs ${notif.read ? "text-gray-600" : "text-slate-800 font-semibold"}`}>
                        {notif.message}
                      </p>
                      <p className="text-[9px] text-gray-400 mt-1 font-medium">
                        {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} 
                        {" • "} 
                        {new Date(notif.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen((prev) => !prev)}
            className="flex items-center gap-3 p-1.5 pr-2.5 rounded-2xl bg-white/90 hover:bg-white border border-gray-200/70 shadow-sm transition"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center text-white font-extrabold text-sm shadow-sm">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="hidden lg:block text-left">
              <h4 className="font-bold text-xs text-slate-800 leading-tight capitalize">
                {userName}
              </h4>
              <p className="text-[10px] text-gray-400 truncate max-w-[110px]">
                {userEmail}
              </p>
            </div>
            <FaChevronDown className={`text-gray-400 text-[10px] ml-1 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`} />
          </button>

          {/* Dropdown Menu */}
          {dropdownOpen && (
            <div className="absolute right-0 top-14 w-56 bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl border border-gray-100 py-2 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="px-5 py-3 border-b border-gray-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Signed in as</p>
                <p className="text-sm font-bold text-slate-800 mt-0.5 truncate capitalize">{userName}</p>
                <p className="text-[11px] text-gray-400 truncate">{userEmail}</p>
              </div>

              <Link
                to="/profile"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-3 px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                <FaUser className="text-gray-400 text-xs" />
                {t('nav.view_profile', 'View Profile')}
              </Link>

              <button
                onClick={handleSwitchAccount}
                className="w-full flex items-center gap-3 px-5 py-2.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 transition"
              >
                <FaUserPlus className="text-indigo-400 text-xs" />
                {t('nav.switch_account', 'Switch Account')}
              </button>

              <div className="border-t border-gray-100 mt-1 pt-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-5 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition"
                >
                  <FaSignOutAlt className="text-red-400 text-xs" />
                  {t('nav.sign_out', 'Log Out')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Topbar;