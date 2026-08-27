import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { FaReceipt } from "react-icons/fa";

const COLORS = [
  "#2563eb",
  "#06b6d4",
  "#22c55e",
  "#f59e0b",
  "#ec4899",
  "#8b5cf6",
  "#ef4444",
];

function ExpenseChart({ expenses = [] }) {
  // Aggregate real expenses by category
  const categoryMap = {};
  expenses.forEach((e) => {
    const cat = e.category || "Other";
    const amt = Number(e.amount) || 0;
    categoryMap[cat] = (categoryMap[cat] || 0) + amt;
  });

  const chartData = Object.keys(categoryMap).map((cat) => ({
    name: cat,
    value: categoryMap[cat],
  }));

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 flex flex-col justify-between">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">
        Expense Breakdown
      </h2>

      {chartData.length === 0 ? (
        <div className="h-72 flex flex-col items-center justify-center text-center p-6 border border-dashed border-gray-200 rounded-2xl bg-slate-50/50 space-y-2">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg">
            <FaReceipt />
          </div>
          <p className="text-sm font-bold text-slate-700">No expenses recorded</p>
          <p className="text-xs text-gray-400">Add trip expenses in the Budget tab to see category analytics.</p>
        </div>
      ) : (
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                outerRadius={90}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={index}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [`₹${Number(value).toLocaleString()}`, "Amount"]} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export default ExpenseChart;