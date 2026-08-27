import { Link } from "react-router-dom";
import { FaBullseye } from "react-icons/fa";

function TravelGoals({ trips = [] }) {
  const total = trips.length;
  const completed = trips.filter(
    (t) => (t.status || "").toLowerCase() === "completed"
  ).length;
  const upcoming = total - completed;

  // Destination count from real trips
  const destinations = new Set(
    trips.map((t) => t.destination || t.title).filter(Boolean)
  ).size;

  // Budget utilization: if there are trips with budget defined
  const totalBudget = trips.reduce((s, t) => s + (Number(t.budget) || 0), 0);

  const goals = [
    {
      title: `Trips Created (${total} so far)`,
      target: Math.max(10, total),
      current: total,
    },
    {
      title: `Destinations Visited (${destinations} unique)`,
      target: Math.max(10, destinations),
      current: destinations,
    },
    {
      title: `Completed Trips (${completed} of ${total})`,
      target: Math.max(total, 5),
      current: completed,
    },
  ];

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Travel Goals</h2>
          <p className="text-sm text-gray-400 mt-0.5">Based on your trips</p>
        </div>
        <Link
          to="/trips"
          className="text-xs text-blue-600 font-semibold hover:underline"
        >
          View Trips →
        </Link>
      </div>

      {total === 0 ? (
        <div className="py-8 px-4 border border-dashed border-gray-200 rounded-2xl bg-slate-50/50 text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-lg mx-auto">
            <FaBullseye />
          </div>
          <p className="text-sm font-bold text-slate-700">No goals yet</p>
          <p className="text-xs text-gray-400">
            Create your first trip to start tracking your travel goals.
          </p>
          <Link
            to="/trips/create"
            className="inline-block mt-2 text-xs font-semibold bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition"
          >
            + Create Trip
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {goals.map((goal) => {
            const pct =
              goal.target > 0
                ? Math.min(100, Math.round((goal.current / goal.target) * 100))
                : 0;
            return (
              <div key={goal.title}>
                <div className="flex justify-between mb-2">
                  <span className="font-medium text-slate-700 text-sm">
                    {goal.title}
                  </span>
                  <span className="text-blue-600 font-bold text-sm">{pct}%</span>
                </div>

                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 to-cyan-500 rounded-full transition-all duration-700"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default TravelGoals;