import {
  FaPlane,
  FaMoneyBillWave,
  FaCalendarAlt,
  FaHistory,
} from "react-icons/fa";

function RecentActivity({ trips = [], expenses = [] }) {
  const activities = [];

  // Generate activities from real trips
  trips.slice(0, 3).forEach((t) => {
    activities.push({
      icon: <FaPlane />,
      title: `Trip: ${t.destination || t.title || "Adventure"}`,
      description: t.startDate ? `Scheduled for ${t.startDate}` : "Trip planned",
      color: "bg-blue-50 text-blue-600",
    });
  });

  // Generate activities from real expenses
  expenses.slice(0, 3).forEach((e) => {
    activities.push({
      icon: <FaMoneyBillWave />,
      title: `Expense: ${e.title || "Payment"}`,
      description: `₹${Number(e.amount || 0).toLocaleString()} in ${e.category || "General"}`,
      color: "bg-emerald-50 text-emerald-600",
    });
  });

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 h-full flex flex-col justify-between">
      <div>
        <h2 className="text-xl font-bold text-slate-800 mb-6">
          Recent Activity
        </h2>

        {activities.length === 0 ? (
          <div className="text-center py-8 px-4 border border-dashed border-gray-200 rounded-2xl bg-slate-50/50 space-y-2">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-lg mx-auto">
              <FaHistory />
            </div>
            <p className="text-sm font-bold text-slate-700">No recent activity</p>
            <p className="text-xs text-gray-400">Actions like creating trips or logging expenses will appear here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.slice(0, 4).map((activity, index) => (
              <div
                key={index}
                className="flex items-center gap-3.5 p-2 rounded-2xl hover:bg-slate-50 transition"
              >
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-bold flex-shrink-0 ${activity.color}`}
                >
                  {activity.icon}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-800 text-xs sm:text-sm truncate">
                    {activity.title}
                  </h3>

                  <p className="text-gray-400 text-xs truncate">
                    {activity.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default RecentActivity;