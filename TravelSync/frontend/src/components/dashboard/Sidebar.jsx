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
  FaTicketAlt,
} from "react-icons/fa";

function Sidebar({ isOpen = false, onClose }) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const menuItems = [
    { title: t('nav.dashboard', 'Dashboard'), icon: <FaHome />, path: "/dashboard" },
    { title: t('nav.trips', 'Trips'), icon: <FaSuitcase />, path: "/trips" },
    { title: t('nav.journey', 'Journey'), icon: <FaMapMarkedAlt />, path: "/journey" },
    { title: t('nav.budget', 'Budget & Split'), icon: <FaWallet />, path: "/budget" },
    { title: t('nav.checklist', 'Checklist'), icon: <FaTasks />, path: "/checklist" },
    { title: t('nav.memories', 'Memories'), icon: <FaImages />, path: "/memories" },
    { title: t('nav.tourist_portal', 'Family Travel Pass'), icon: <FaTicketAlt />, path: "/tourist" },
    { title: t('nav.profile', 'Profile'), icon: <FaUser />, path: "/profile" },
    { title: t('nav.settings', 'Settings'), icon: <FaCog />, path: "/settings" },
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
        bg-white/95 backdrop-blur-2xl border-r border-slate-200/80 shadow-[4px_0_24px_-4px_rgba(15,23,42,0.04)]
        flex flex-col overflow-hidden transition-transform duration-300 ease-in-out select-none overscroll-contain
        ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}
    >
      {/* Logo Header */}
      <div className="px-6 py-5 border-b border-gray-100/80 flex items-center justify-between shrink-0">
        <Link to="/dashboard" onClick={handleNavClick} className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 text-white flex items-center justify-center text-lg shadow-md shadow-blue-500/25 group-hover:scale-105 transition-transform duration-300">
            <FaCompass className="group-hover:rotate-45 transition-transform duration-500 text-base" />
          </div>
          <div>
            <h1 className="text-lg font-black bg-gradient-to-r from-blue-700 via-indigo-600 to-cyan-600 bg-clip-text text-transparent tracking-tight">
              {t('common.app_name', 'TravelSync')}
            </h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              {t('common.app_tagline', 'Family & Group Travel Co-pilot')}
            </p>
          </div>
        </Link>

        {/* Close Button on Mobile */}
        <button
          onClick={onClose}
          aria-label="Close sidebar"
          className="lg:hidden p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-slate-100 transition"
        >
          <FaTimes className="text-lg" />
        </button>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-3.5 sm:px-4 py-3 space-y-1 overflow-y-auto no-scrollbar overscroll-contain">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={handleNavClick}
            className={({ isActive }) =>
              `w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all duration-200 ${
                isActive
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25 scale-[1.02]"
                  : "text-slate-600 hover:bg-white/90 hover:text-blue-600 hover:shadow-sm"
              }`
            }
          >
            <span className="text-base">{item.icon}</span>
            <span>{item.title}</span>
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-3.5 sm:p-4 border-t border-gray-100/80 shrink-0">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:text-rose-600 hover:bg-rose-50/70 transition"
        >
          <FaSignOutAlt className="text-sm" />
          <span>{t('nav.sign_out', 'Sign Out')}</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;