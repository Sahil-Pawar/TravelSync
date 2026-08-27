import { Link } from "react-router-dom";

function BudgetOverview({ totalBudget = 0, totalSpent = 0 }) {
  const budgetNum = Number(totalBudget) || 0;
  const spentNum = Number(totalSpent) || 0;
  const remaining = Math.max(0, budgetNum - spentNum);
  const progress = budgetNum > 0 ? Math.min(100, Math.round((spentNum / budgetNum) * 100)) : 0;

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Budget Overview
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Monitor and control your personal and trip expenditures
          </p>
        </div>

        <Link
          to="/budget"
          className="text-blue-600 hover:text-blue-700 font-semibold text-sm hover:underline"
        >
          View Details →
        </Link>
      </div>

      <div className="grid sm:grid-cols-3 gap-6">
        <div className="bg-slate-50 p-4 rounded-2xl border border-gray-100">
          <p className="text-gray-500 text-xs font-semibold uppercase">Total Budget</p>
          <h3 className="text-2xl font-bold text-slate-800 mt-1">
            ₹{budgetNum.toLocaleString()}
          </h3>
        </div>

        <div className="bg-red-50/50 p-4 rounded-2xl border border-red-100">
          <p className="text-gray-500 text-xs font-semibold uppercase">Spent</p>
          <h3 className="text-2xl font-bold text-red-600 mt-1">
            ₹{spentNum.toLocaleString()}
          </h3>
        </div>

        <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100">
          <p className="text-gray-500 text-xs font-semibold uppercase">Remaining</p>
          <h3 className="text-2xl font-bold text-emerald-600 mt-1">
            ₹{remaining.toLocaleString()}
          </h3>
        </div>
      </div>

      <div className="mt-8">
        <div className="flex justify-between text-sm mb-2">
          <span className="font-medium text-slate-700">
            Total Budget Utilized
          </span>
          <span className="text-blue-600 font-bold">
            {progress}%
          </span>
        </div>

        <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full transition-all duration-700"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export default BudgetOverview;