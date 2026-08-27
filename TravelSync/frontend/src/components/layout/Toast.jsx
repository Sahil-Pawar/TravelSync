import { useEffect, useState } from "react";
import { useNotifications } from "../../context/NotificationContext";
import { FaBell, FaTimes, FaComments, FaMapMarkerAlt, FaWallet } from "react-icons/fa";

function Toast() {
  const { lastNotification, clearLastNotification } = useNotifications();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (lastNotification) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        setTimeout(() => clearLastNotification(), 300); // Wait for transition
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [lastNotification, clearLastNotification]);

  if (!lastNotification) return null;

  const getIcon = () => {
    switch (lastNotification.type) {
      case "CHAT": return <FaComments className="text-blue-500" />;
      case "ITINERARY": return <FaMapMarkerAlt className="text-emerald-500" />;
      case "EXPENSE": return <FaWallet className="text-amber-500" />;
      default: return <FaBell className="text-indigo-500" />;
    }
  };

  return (
    <div
      className={`fixed bottom-6 right-6 z-[60] bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 max-w-sm w-full flex items-start gap-4 transform transition-all duration-300 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
      }`}
    >
      <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-lg shrink-0">
        {getIcon()}
      </div>
      <div className="flex-1">
        <h4 className="text-sm font-bold text-slate-800">New Activity</h4>
        <p className="text-xs text-gray-600 mt-1 line-clamp-2">
          {lastNotification.message}
        </p>
      </div>
      <button
        onClick={() => setVisible(false)}
        className="text-gray-400 hover:text-gray-600 transition"
      >
        <FaTimes />
      </button>
    </div>
  );
}

export default Toast;
