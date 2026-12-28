import { NavLink, useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  FaHome,
  FaSuitcase,
  FaWallet,
  FaTasks,
  FaImages,
  FaUser,
  FaCog,
  FaSignOutAlt,
  FaTimes,
  FaCompass,
  FaMapMarkedAlt,
  FaMagic,
} from "react-icons/fa";

function Sidebar({ isOpen = false, onClose }) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const userName =
    localStorage.getItem("userName") ||
    localStorage.getItem("userEmail")?.split("@")[0] ||
    "Traveler";
  const userEmail = localStorage.getItem("userEmail") || "";

  const navGroups = [
    {
      label: "Workspace",
      items: [
        { title: t("nav.dashboard", "Dashboard"), icon: <FaHome />, path: "/dashboard" },
        { title: t("nav.trips", "My Trips"), icon: <FaSuitcase />, path: "/trips" },
        {
          title: "AI Trip Planner",
          icon: <FaMagic />,
          path: "/ai-planner",
          badge: "AI",
        },
      ],
    },
    {
      label: "Plan & Track",
      items: [
        { title: t("nav.journey", "Live Tracking"), icon: <FaMapMarkedAlt />, path: "/journey" },
        { title: t("nav.budget", "Budget & Split"), icon: <FaWallet />, path: "/budget" },
        { title: t("nav.checklist", "Checklist"), icon: <FaTasks />, path: "/checklist" },
        { title: t("nav.memories", "Memories"), icon: <FaImages />, path: "/memories" },
      ],
    },
    {
      label: "Account",
      items: [
        { title: t("nav.profile", "Profile"), icon: <FaUser />, path: "/profile" },
        { title: t("nav.settings", "Settings"), icon: <FaCog />, path: "/settings" },
      ],
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userName");
    localStorage.removeItem("userRole");
    if (onClose) onClose();
    navigate("/login");
  };

  const handleNavClick = () => {
    if (onClose) onClose();
  };

  return (
    <aside
      className={`
        fixed top-0 left-0 z-50 h-screen w-72
        bg-white/95 backdrop-blur-2xl border-r border-slate-200/80
        shadow-[4px_0_24px_-8px_rgba(23,43,58,0.06)]
        flex flex-col overflow-hidden transition-transform duration-300 ease-out select-none overscroll-contain
        ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}
    >
      {/* Brand Header */}
      <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between shrink-0">
        <Link to="/dashboard" onClick={handleNavClick} className="flex items-center gap-3 group">
          <div className="relative w-10 h-10 rounded-2xl bg-[#176B87] text-white flex items-center justify-center shadow-md shadow-[#176B87]/25 group-hover:scale-105 transition-transform duration-300">
            <FaCompass className="text-lg group-hover:rotate-45 transition-transform duration-500" />
            <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#FF8A65] border-2 border-white" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-[#172B3A] tracking-tight leading-none">
              {t("common.app_name", "TravelSync")}
            </h1>
            <p className="text-[11px] font-medium text-[#5B7083] mt-1">
              {t("common.app_tagline", "Family Travel Companion")}
            </p>
          </div>
        </Link>

        {/* Mobile Close Button */}
        <button
          onClick={onClose}
          aria-label="Close sidebar"
          className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-[#172B3A] hover:bg-slate-100 transition cursor-pointer"
        >
          <FaTimes className="text-base" />
        </button>
      </div>

      {/* Grouped Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-5 overflow-y-auto no-scrollbar overscroll-contain">
        {navGroups.map((group) => (
          <div key={group.label} className="space-y-1">
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
              {group.label}
            </p>
            {group.items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={handleNavClick}
                className={({ isActive }) =>
                  `relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold transition-all duration-200 group ${
                    isActive
                      ? "bg-[#176B87] text-white shadow-md shadow-[#176B87]/20"
                      : "text-[#42596B] hover:bg-[#E6F2F6]/65 hover:text-[#176B87]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`text-[15px] transition-transform duration-200 group-hover:scale-110 ${
                        isActive ? "text-white" : item.badge ? "text-[#FF8A65]" : "text-slate-400 group-hover:text-[#176B87]"
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span className="flex-1 text-left">{item.title}</span>
                    {item.badge && (
                      <span
                        className={`px-1.5 py-0.5 rounded-md text-[9px] font-extrabold uppercase tracking-wider ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-[#FFF1EC] text-[#E0643E] border border-[#FF8A65]/30"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Bottom User Summary & Logout */}
      <div className="p-4 border-t border-slate-100 shrink-0 space-y-2.5">
        <Link
          to="/profile"
          onClick={handleNavClick}
          className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#F8FAFC] hover:bg-[#E6F2F6]/60 border border-slate-200/60 transition"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#176B87] to-[#64B5D0] text-white flex items-center justify-center text-sm font-extrabold shrink-0">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#172B3A] truncate capitalize">
              {userName}
            </p>
            <p className="text-[11px] text-[#5B7083] truncate">
              {userEmail || "View profile"}
            </p>
          </div>
        </Link>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
        >
          <FaSignOutAlt className="text-xs" />
          <span>{t("nav.sign_out", "Sign Out")}</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
