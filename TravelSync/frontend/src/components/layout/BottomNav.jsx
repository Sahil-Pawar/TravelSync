import { NavLink } from "react-router-dom";
import {
  FaHome,
  FaSuitcase,
  FaWallet,
  FaMapMarkedAlt,
  FaMagic,
} from "react-icons/fa";

const navItems = [
  { title: "Home", icon: <FaHome />, path: "/dashboard" },
  { title: "Trips", icon: <FaSuitcase />, path: "/trips" },
  { title: "AI Plan", icon: <FaMagic />, path: "/ai-planner" },
  { title: "Budget", icon: <FaWallet />, path: "/budget" },
  { title: "Live", icon: <FaMapMarkedAlt />, path: "/journey" },
];

function BottomNav() {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-3 left-3 right-3 z-40 bg-white/92 backdrop-blur-xl border border-slate-200/80 rounded-2xl px-1.5 py-1.5 lg:hidden shadow-[0_8px_30px_-6px_rgba(23,43,58,0.16)]"
    >
      <div className="flex items-center justify-around">
        {navItems.map((item) => (
          <NavLink
            key={item.title}
            to={item.path}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1.5 px-3 rounded-xl text-[10px] font-bold transition-all duration-200 ${
                isActive
                  ? "bg-[#E6F2F6] text-[#176B87]"
                  : "text-slate-500 hover:text-[#172B3A]"
              }`
            }
          >
            <span className="text-[15px] mb-0.5">{item.icon}</span>
            <span>{item.title}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

export default BottomNav;
