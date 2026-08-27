import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { FaChartBar } from "react-icons/fa";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function TripAnalytics({ trips = [] }) {
  // Aggregate real trips by month
  const monthlyCounts = Array(12).fill(0);

  trips.forEach((t) => {
    if (t.startDate) {
      const monthIdx = new Date(t.startDate).getMonth();
      if (!isNaN(monthIdx) && monthIdx >= 0 && monthIdx < 12) {
        monthlyCounts[monthIdx]++;
      }
    }
  });

  const data = MONTHS.map((m, idx) => ({
    month: m,
    trips: monthlyCounts[idx],
  }));

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 flex flex-col justify-between">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">
        Monthly Trip Distribution
      </h2>

      {trips.length === 0 ? (
        <div className="h-72 flex flex-col items-center justify-center text-center p-6 border border-dashed border-gray-200 rounded-2xl bg-slate-50/50 space-y-2">
          <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-lg">
            <FaChartBar />
          </div>
          <p className="text-sm font-bold text-slate-700">No trip data available</p>
          <p className="text-xs text-gray-400">Created and joined trips will automatically chart your schedule.</p>
        </div>
      ) : (
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
              <XAxis dataKey="month" />
              <Tooltip formatter={(value) => [`${value} Trip${value !== 1 ? "s" : ""}`, "Scheduled"]} />
              <Bar
                dataKey="trips"
                fill="#2563eb"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export default TripAnalytics;