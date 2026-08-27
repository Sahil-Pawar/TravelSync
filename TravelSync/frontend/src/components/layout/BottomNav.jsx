import { NavLink } from "react-router-dom";
import {
  FaHome,
  FaSuitcase,
  FaWallet,
  FaTasks,
  FaImages,
  FaMapMarkedAlt,
} from "react-icons/fa";

const navItems = [
  { title: "Home", icon: <FaHome />, path: "/dashboard" },
  { title: "Trips", icon: <FaSuitcase />, path: "/trips" },
  { title: "Journey", icon: <FaMapMarkedAlt />, path: "/journey" },
  { title: "Budget", icon: <FaWallet />, path: "/budget" },
  { title: "Checklist", icon: <FaTasks />, path: "/checklist" },
];

function BottomNav() {
  return (
    <nav 
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-lg border-t border-gray-200/80 px-2 py-2 lg:hidden shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
    >
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.title}
            to={item.path}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1 px-3 rounded-xl text-xs font-semibold transition-all duration-200 ${
                isActive
                  ? "text-blue-600 scale-105"
                  : "text-gray-500 hover:text-slate-800"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={`text-lg p-1 rounded-lg transition-colors ${
                    isActive ? "bg-blue-50 text-blue-600" : "text-gray-500"
                  }`}
                >
                  {item.icon}
                </div>
                <span className="mt-0.5 tracking-tight text-[11px]">{item.title}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

export default BottomNav;
