import { Link } from "react-router-dom";
import {
  FaPlus,
  FaWallet,
  FaTasks,
  FaImages,
} from "react-icons/fa";

const actions = [
  { title: "New Trip", icon: <FaPlus />, path: "/trips/create", color: "bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white" },
  { title: "Add Expense", icon: <FaWallet />, path: "/budget", color: "bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white" },
  { title: "Checklist", icon: <FaTasks />, path: "/checklist", color: "bg-amber-50 text-amber-600 hover:bg-amber-600 hover:text-white" },
  { title: "Add Memory", icon: <FaImages />, path: "/memories", color: "bg-purple-50 text-purple-600 hover:bg-purple-600 hover:text-white" },
];

function QuickActions() {
  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 h-full flex flex-col justify-between">
      <div>
        <h2 className="text-xl font-bold text-slate-800">
          Quick Actions
        </h2>
        <p className="text-xs text-gray-500 mt-1">Frequently used travel tools</p>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-6">
        {actions.map((action) => (
          <Link
            key={action.title}
            to={action.path}
            className={`rounded-2xl p-4 flex flex-col items-center justify-center text-center transition-all duration-200 border border-gray-100 ${action.color}`}
          >
            <div className="text-2xl mb-2">
              {action.icon}
            </div>
            <p className="font-semibold text-xs tracking-tight">{action.title}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default QuickActions;