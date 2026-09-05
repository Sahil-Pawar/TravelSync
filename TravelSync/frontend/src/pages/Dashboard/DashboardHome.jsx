import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  FaSuitcase,
  FaCalendarCheck,
  FaClock,
  FaWallet,
  FaPlus,
  FaReceipt,
  FaPlane,
  FaArrowRight,
  FaCheckCircle,
  FaMapMarkerAlt,
} from "react-icons/fa";
import { getTrips } from "../../api/tripApi";
import expenseApi from "../../api/expenseApi";

function DashboardHome() {
  const { t } = useTranslation();

  const currentUserName =
    localStorage.getItem("userName") ||
    localStorage.getItem("userEmail")?.split("@")[0] ||
    "Explorer";

  const [trips, setTrips] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [tripsRes, expRes] = await Promise.allSettled([
          getTrips(),
          expenseApi.getMyExpenses(),
        ]);

        if (tripsRes.status === "fulfilled" && Array.isArray(tripsRes.value?.data)) {
          setTrips(tripsRes.value.data);
        }

        if (expRes.status === "fulfilled" && Array.isArray(expRes.value?.data)) {
          setExpenses(expRes.value.data);
        }
      } catch (err) {
        console.warn("Dashboard data load error:", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const totalTrips = trips.length;
  const completedTrips = trips.filter((t) => (t.status || "").toLowerCase() === "completed").length;
  const plannedTrips = totalTrips - completedTrips;
  const latestTrip = trips[trips.length - 1] || trips[0];
  const activeTripBudget = latestTrip?.budget != null ? Number(latestTrip.budget) : 0;
  const totalBudget = trips.reduce((sum, t) => sum + (Number(t.budget) || 0), 0);
  const totalSpent = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* =================================================================== */}
      {/* HERO WELCOME BANNER */}
      {/* =================================================================== */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 p-8 sm:p-10 text-white shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <span className="text-xs font-black uppercase tracking-widest text-blue-100 bg-white/20 px-3 py-1 rounded-full w-max inline-block">
              ✨ {t('common.app_tagline', 'Family & Group Travel Co-pilot')}
            </span>
            <h1 className="text-2xl sm:text-4xl font-black mt-2.5 tracking-tight">
              {t('dashboard.welcome_user', 'Welcome back')}, {currentUserName}! 👋
            </h1>
            <p className="text-blue-100 text-xs sm:text-sm mt-1.5 max-w-xl">
              {t('dashboard.welcome_subtitle', 'Plan itineraries, track group expenses, share travel passes, and organize unforgettable family memories together.')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/trips/create"
              className="inline-flex items-center gap-2 bg-white text-blue-700 hover:bg-blue-50 px-5 py-3 rounded-2xl font-bold text-xs sm:text-sm shadow-md transition transform hover:-translate-y-0.5"
            >
              <FaPlus /> {t('dashboard.plan_new_trip', 'Plan New Trip')}
            </Link>

            <Link
              to={latestTrip ? `/budget?tripId=${latestTrip.id}` : "/budget"}
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 px-5 py-3 rounded-2xl font-bold text-xs sm:text-sm backdrop-blur-sm transition"
            >
              <FaWallet /> {t('dashboard.budget_split', 'Budget & Splitwise')}
            </Link>
          </div>
        </div>

        {/* Decorative backdrop glow */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
      </div>

      {/* =================================================================== */}
      {/* STATS SUMMARY GRID */}
      {/* =================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Trips */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl shadow-inner">
            <FaSuitcase />
          </div>
          <div>
            <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">{t('dashboard.total_trips', 'Total Trips')}</p>
            <h3 className="text-2xl font-black text-slate-800 mt-1">{totalTrips}</h3>
            <span className="text-xs text-blue-600 font-semibold">{plannedTrips} {t('common.upcoming', 'Upcoming')}</span>
          </div>
        </div>

        {/* Completed Trips */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-2xl shadow-inner">
            <FaCalendarCheck />
          </div>
          <div>
            <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">{t('dashboard.completed_trips', 'Completed')}</p>
            <h3 className="text-2xl font-black text-emerald-600 mt-1">{completedTrips}</h3>
            <span className="text-xs text-emerald-600 font-semibold">{t('common.saved', 'Memories Saved')}</span>
          </div>
        </div>

        {/* Trip Budget */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-2xl shadow-inner">
            <FaWallet />
          </div>
          <div>
            <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">{t('dashboard.total_budget', 'Trip Budget')}</p>
            <h3 className="text-2xl font-black text-indigo-600 mt-1">₹{activeTripBudget.toLocaleString()}</h3>
            <span className="text-xs text-indigo-600 font-semibold">
              {latestTrip?.destination || "Active Trip"}
            </span>
          </div>
        </div>

        {/* Total Spent */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center text-2xl shadow-inner">
            <FaReceipt />
          </div>
          <div>
            <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">{t('dashboard.total_spent', 'Total Spent')}</p>
            <h3 className="text-2xl font-black text-rose-600 mt-1">₹{totalSpent.toLocaleString()}</h3>
            <span className="text-xs text-rose-500 font-semibold">{expenses.length} Records</span>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* UPCOMING TRIPS & QUICK SHORTCUTS */}
      {/* =================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Trips Column (2 cols) */}
        <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <FaPlane className="text-blue-600" /> {t('dashboard.upcoming_trips_title', 'Upcoming Family Journeys')}
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                {t('dashboard.upcoming_trips_subtitle', 'Your group travel plans, scheduled dates, and destination overviews.')}
              </p>
            </div>

            <Link
              to="/trips"
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              {t('dashboard.view_all_trips', 'View All')} <FaArrowRight className="text-[10px]" />
            </Link>
          </div>

          <div className="space-y-4">
            {trips.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <p className="text-sm font-bold text-slate-600">{t('dashboard.no_upcoming_trips', 'No trips planned yet.')}</p>
                <Link
                  to="/trips/create"
                  className="inline-block mt-3 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold shadow"
                >
                  {t('dashboard.plan_new_trip', 'Plan Your First Trip')}
                </Link>
              </div>
            ) : (
              trips.slice(0, 4).map((trip, idx) => (
                <div
                  key={`${trip.id}-${idx}`}
                  className="p-5 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center text-xl font-bold shadow-md shadow-blue-500/20">
                      {trip.destination?.charAt(0).toUpperCase() || "T"}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-base">
                        {trip.destination || trip.title || "Family Holiday"}
                      </h4>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {trip.startDate || "Upcoming"} • {t('trips.invite_code_label', 'Code')}:{" "}
                        <span className="font-mono text-blue-600 font-bold">
                          {trip.inviteCode || "TRIP-2026"}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 self-end sm:self-center">
                    <div className="text-right">
                      <span className="text-xs font-black text-slate-700 block">
                        ₹{Number(trip.budget || 0).toLocaleString()}
                      </span>
                      <span className="text-[10px] text-emerald-600 font-semibold">
                        {trip.status || t('common.upcoming', 'Upcoming')}
                      </span>
                    </div>

                    <Link
                      to={`/budget?tripId=${trip.id}`}
                      className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-100 text-slate-800 rounded-xl text-xs font-bold transition shadow-sm"
                    >
                      {t('dashboard.budget_split', 'Budget & Split')}
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions (1 col) */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <FaCheckCircle className="text-blue-500" /> {t('dashboard.quick_actions_title', 'Quick Travel Shortcuts')}
            </h3>

            <div className="space-y-2.5">
              <Link
                to="/trips/create"
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 transition text-xs font-bold border border-slate-100"
              >
                <div className="flex items-center gap-3">
                  <FaSuitcase className="text-blue-600" />
                  <span>{t('dashboard.action_create_trip', 'Create New Trip')}</span>
                </div>
                <FaArrowRight className="text-gray-400 text-xs" />
              </Link>

              <Link
                to="/budget"
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 transition text-xs font-bold border border-slate-100"
              >
                <div className="flex items-center gap-3">
                  <FaWallet className="text-emerald-600" />
                  <span>{t('dashboard.action_add_expense', 'Settle Up Expenses')}</span>
                </div>
                <FaArrowRight className="text-gray-400 text-xs" />
              </Link>

              <Link
                to="/journey"
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 transition text-xs font-bold border border-slate-100"
              >
                <div className="flex items-center gap-3">
                  <FaMapMarkerAlt className="text-indigo-600" />
                  <span>{t('dashboard.action_live_journey', 'Live Journey Tracker')}</span>
                </div>
                <FaArrowRight className="text-gray-400 text-xs" />
              </Link>

              <Link
                to="/checklist"
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 hover:bg-purple-50 text-slate-700 hover:text-purple-700 transition text-xs font-bold border border-slate-100"
              >
                <div className="flex items-center gap-3">
                  <FaSuitcase className="text-purple-600" />
                  <span>{t('dashboard.action_checklist', 'Packing Checklist')}</span>
                </div>
                <FaArrowRight className="text-gray-400 text-xs" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardHome;