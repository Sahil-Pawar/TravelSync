import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  FaBell,
  FaSearch,
  FaSignOutAlt,
  FaUser,
  FaChevronDown,
  FaUserPlus,
  FaCheckDouble,
  FaBars,
  FaGlobe,
  FaCog,
} from "react-icons/fa";
import { useNotifications } from "../../context/NotificationContext";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";

const ROUTE_META = {
  "/dashboard": { key: "dashboard.title", title: "Dashboard", sub: "Your trips, budgets & upcoming plans" },
  "/trips": { key: "trips.explore_title", title: "My Trips", sub: "Manage and collaborate on family journeys" },
  "/trips/create": { title: "Create a Trip", sub: "Set destination, dates & group budget" },
  "/my-trips": { title: "My Trips", sub: "Trips you organize or joined" },
  "/ai-planner": { title: "AI Trip Planner", sub: "Design optimized day-by-day itineraries" },
  "/journey": { title: "Live Tracking", sub: "Map view, route milestones & safety SOS" },
  "/budget": { title: "Budget & Expenses", sub: "Track spending & split bills fairly" },
  "/checklist": { title: "Packing Checklist", sub: "Stay ready with shared family lists" },
  "/memories": { title: "Travel Memories", sub: "Relive moments from your journeys" },
  "/profile": { title: "Profile", sub: "Your travel identity & emergency info" },
  "/settings": { title: "Settings", sub: "Language, currency & account preferences" },
};

function Topbar({ onOpenMobileMenu }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [userName, setUserName] = useState("User");
  const [userEmail, setUserEmail] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  const dropdownRef = useRef(null);
  const notifRef = useRef(null);

  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const { t, i18n } = useTranslation();

  const routeInfo = location.pathname.startsWith("/trip/")
    ? { title: "Trip Details", sub: "Itinerary, budget, documents & companions" }
    : ROUTE_META[location.pathname] || { title: "TravelSync", sub: "Family travel companion" };

  const toggleLanguage = () => {
    const nextLang = i18n.language === "en" ? "mr" : "en";
    i18n.changeLanguage(nextLang);
    toast.success(nextLang === "mr" ? "भाषा मराठीवर बदलली!" : "Language switched to English!");
  };

  useEffect(() => {
    const storedName = localStorage.getItem("userName");
    const storedEmail = localStorage.getItem("userEmail");
    if (storedName) setUserName(storedName);
    else if (storedEmail) setUserName(storedEmail.split("@")[0]);
    if (storedEmail) setUserEmail(storedEmail);
  }, []);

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

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchValue.trim();
    if (q) {
      navigate(`/trips?q=${encodeURIComponent(q)}`);
    } else {
      navigate("/trips");
    }
  };

  const handleNotificationClick = (notif) => {
    if (!notif.read) markAsRead(notif.id);
    if (notif.tripId) navigate(`/trip/${notif.tripId}`);
    setNotifOpen(false);
  };

  return (
    <header className="glass-panel px-4 sm:px-6 py-3 flex justify-between items-center gap-3 rounded-2xl transition-all">
      <div className="flex items-center gap-3 min-w-0">
        {/* Mobile Menu Button */}
        <button
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2.5 rounded-xl bg-slate-100 hover:bg-[#E6F2F6] text-[#172B3A] hover:text-[#176B87] transition cursor-pointer shrink-0"
        >
          <FaBars className="text-sm" />
        </button>

        <div className="min-w-0">
          <h1 className="text-base sm:text-xl font-extrabold text-[#172B3A] leading-tight truncate">
            {routeInfo.key ? t(routeInfo.key, routeInfo.title) : routeInfo.title}
          </h1>
          <p className="text-[#5B7083] text-[11px] sm:text-xs truncate hidden sm:block">
            {routeInfo.sub}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Working Global Search */}
        <form onSubmit={handleSearchSubmit} className="relative hidden md:block">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
          <input
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder={t("nav.search_placeholder", "Search trips or destinations...")}
            className="pl-9 pr-4 py-2 rounded-xl bg-[#F8FAFC] hover:bg-white border border-slate-200/80 text-xs text-[#172B3A] placeholder:text-slate-400 focus:ring-2 focus:ring-[#176B87]/25 focus:border-[#176B87] focus:bg-white outline-none w-56 lg:w-64 transition"
          />
        </form>

        {/* Language Switcher Pill */}
        <button
          onClick={toggleLanguage}
          aria-label="Toggle Language"
          className="bg-[#F0F7FA] hover:bg-[#E6F2F6] px-2.5 sm:px-3 py-2 rounded-xl text-[#176B87] border border-[#64B5D0]/30 transition flex items-center gap-1.5 cursor-pointer"
          title="Switch Language / भाषा बदला"
        >
          <FaGlobe className="text-xs sm:text-sm" />
          <span className="hidden sm:inline text-[11px] font-bold">
            {i18n.language === "en" ? "EN" : "मराठी"}
          </span>
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Notifications"
            className="relative bg-white hover:bg-[#F0F7FA] p-2.5 rounded-xl text-[#42596B] hover:text-[#176B87] border border-slate-200/80 transition flex items-center justify-center cursor-pointer"
          >
            <FaBell className="text-xs sm:text-sm" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF8A65] opacity-70" />
                <span className="relative inline-flex rounded-full h-4 w-4 bg-[#FF8A65] text-[9px] font-bold text-white items-center justify-center border-2 border-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-[-48px] sm:right-0 top-12 w-72 sm:w-80 bg-white rounded-2xl shadow-xl border border-slate-200/80 z-50 overflow-hidden flex flex-col max-h-[380px] animate-page-enter">
              <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center bg-[#F8FAFC]">
                <p className="text-[11px] font-bold text-[#172B3A] uppercase tracking-wider">
                  {t("nav.notifications", "Notifications")}
                </p>
                {unreadCount > 0 && (
                  <button
                    onClick={() => {
                      markAllAsRead();
                      setNotifOpen(false);
                    }}
                    className="text-[10px] font-bold text-[#176B87] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <FaCheckDouble /> {t("nav.mark_all_read", "Mark all read")}
                  </button>
                )}
              </div>
              <div className="overflow-y-auto flex-1 p-2 space-y-1">
                {notifications.length === 0 ? (
                  <p className="text-xs text-center text-slate-400 py-8 font-medium">
                    {t("nav.no_notifications", "All caught up — no new notifications")}
                  </p>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => handleNotificationClick(notif)}
                      className={`p-3 rounded-xl cursor-pointer transition ${
                        notif.read
                          ? "bg-white hover:bg-slate-50"
                          : "bg-[#E6F2F6]/60 border border-[#64B5D0]/30 hover:bg-[#E6F2F6]"
                      }`}
                    >
                      <p className={`text-xs ${notif.read ? "text-slate-600" : "text-[#172B3A] font-semibold"}`}>
                        {notif.message}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        {new Date(notif.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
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
            className="flex items-center gap-2.5 p-1 pr-2.5 rounded-xl bg-white hover:bg-[#F8FAFC] border border-slate-200/80 transition cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#176B87] to-[#64B5D0] flex items-center justify-center text-white font-bold text-xs">
              {userName.charAt(0).toUpperCase()}
            </div>
            <span className="hidden lg:block font-semibold text-xs text-[#172B3A] max-w-[100px] truncate capitalize">
              {userName}
            </span>
            <FaChevronDown
              className={`text-slate-400 text-[9px] transition-transform duration-200 ${
                dropdownOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 top-12 w-56 bg-white rounded-2xl shadow-xl border border-slate-200/80 py-1.5 z-50 overflow-hidden animate-page-enter">
              <div className="px-4 py-2.5 border-b border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Signed in as</p>
                <p className="text-sm font-bold text-[#172B3A] mt-0.5 truncate capitalize">{userName}</p>
                <p className="text-[11px] text-[#5B7083] truncate">{userEmail}</p>
              </div>

              <Link
                to="/profile"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#172B3A] hover:bg-[#F0F7FA] transition"
              >
                <FaUser className="text-slate-400 text-[11px]" />
                {t("nav.view_profile", "View Profile")}
              </Link>

              <Link
                to="/settings"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#172B3A] hover:bg-[#F0F7FA] transition"
              >
                <FaCog className="text-slate-400 text-[11px]" />
                {t("nav.settings", "Settings")}
              </Link>

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#176B87] hover:bg-[#F0F7FA] transition cursor-pointer"
              >
                <FaUserPlus className="text-[#64B5D0] text-[11px]" />
                {t("nav.switch_account", "Switch Account")}
              </button>

              <div className="border-t border-slate-100 mt-1 pt-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                >
                  <FaSignOutAlt className="text-rose-400 text-[11px]" />
                  {t("nav.sign_out", "Log Out")}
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
