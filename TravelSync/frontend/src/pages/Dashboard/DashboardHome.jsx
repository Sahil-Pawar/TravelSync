import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  FaSuitcase,
  FaCalendarCheck,
  FaWallet,
  FaPlus,
  FaReceipt,
  FaArrowRight,
  FaMapMarkerAlt,
  FaMagic,
  FaTasks,
  FaImages,
  FaCalendarAlt,
  FaCopy,
  FaCheck,
  FaUsers,
} from "react-icons/fa";
import { getTrips } from "../../api/tripApi";
import expenseApi from "../../api/expenseApi";
import { getDestinationImage } from "../../utils/destinationImages";
import { StatSkeleton } from "../../components/ui/Skeleton";
import toast from "react-hot-toast";

function DashboardHome() {
  const { t } = useTranslation();

  const currentUserName =
    localStorage.getItem("userName") ||
    localStorage.getItem("userEmail")?.split("@")[0] ||
    "Explorer";

  const [trips, setTrips] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);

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
  const completedTrips = trips.filter((tr) => (tr.status || "").toLowerCase() === "completed").length;
  const plannedTrips = totalTrips - completedTrips;
  const latestTrip = trips[trips.length - 1] || trips[0];
  const totalBudget = trips.reduce((sum, tr) => sum + (Number(tr.budget) || 0), 0);
  const totalSpent = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const remaining = Math.max(0, totalBudget - totalSpent);
  const spendPct = totalBudget > 0 ? Math.min(100, Math.round((totalSpent / totalBudget) * 100)) : 0;

  const todayFormatted = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  const handleCopyCode = (e, trip) => {
    e.preventDefault();
    e.stopPropagation();
    if (!trip.inviteCode) return;
    navigator.clipboard?.writeText(trip.inviteCode);
    setCopiedId(trip.id);
    toast.success(`Invite code ${trip.inviteCode} copied`);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const recentExpenses = [...expenses]
    .sort((a, b) => new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0))
    .slice(0, 5);

  return (
    <div className="space-y-6 sm:space-y-7 max-w-7xl mx-auto pb-12">
      {/* ── WELCOME HERO BANNER ── */}
      <section className="relative overflow-hidden rounded-3xl ts-hero-gradient p-6 sm:p-9 text-white shadow-[0_18px_40px_-14px_rgba(23,107,135,0.4)]">
        {/* Subtle destination photo texture */}
        <img
          src={getDestinationImage(latestTrip?.destination || "valley", 1)}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-[0.18] mix-blend-luminosity pointer-events-none"
        />
        <div className="absolute -top-20 -right-16 w-80 h-80 rounded-full bg-[#64B5D0]/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-[#FF8A65]/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#D8F0F8] bg-white/12 border border-white/15 px-3 py-1 rounded-full backdrop-blur-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF8A65]" />
              <span>{todayFormatted}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold mt-3 tracking-tight leading-tight">
              {t("dashboard.welcome_user", "Welcome back")},{" "}
              <span className="capitalize">{currentUserName}</span>
            </h1>

            <p className="text-white/80 text-xs sm:text-sm mt-2 leading-relaxed max-w-xl">
              {t(
                "dashboard.welcome_subtitle",
                "Plan itineraries, track group expenses, and organize unforgettable family memories together."
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full lg:w-auto">
            <Link
              to="/trips/create"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-white text-[#172B3A] hover:bg-[#F0F7FA] px-5 py-3 rounded-xl font-bold text-xs sm:text-sm shadow-md transition active:scale-[0.98]"
            >
              <FaPlus className="text-[#176B87] text-xs" />
              <span>{t("dashboard.plan_new_trip", "Plan New Trip")}</span>
            </Link>

            <Link
              to="/ai-planner"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-[#FF8A65] hover:bg-[#F2744D] text-white px-5 py-3 rounded-xl font-bold text-xs sm:text-sm shadow-md shadow-[#FF8A65]/30 transition active:scale-[0.98]"
            >
              <FaMagic className="text-xs" />
              <span>AI Trip Planner</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ── KPI METRICS GRID ── */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {loading ? (
          <>
            <StatSkeleton />
            <StatSkeleton />
            <StatSkeleton />
            <StatSkeleton />
          </>
        ) : (
          <>
            <div className="ts-card p-5 flex items-center gap-4 hover:border-[#64B5D0]/50 transition">
              <div className="w-12 h-12 rounded-2xl bg-[#E6F2F6] text-[#176B87] flex items-center justify-center text-lg shrink-0">
                <FaSuitcase />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5B7083]">
                  {t("dashboard.total_trips", "Total Trips")}
                </p>
                <p className="text-2xl font-extrabold text-[#172B3A] leading-tight mt-0.5">
                  {totalTrips}
                </p>
                <p className="text-[11px] font-semibold text-[#176B87] mt-0.5">
                  {plannedTrips} {t("common.upcoming", "Upcoming")}
                </p>
              </div>
            </div>

            <div className="ts-card p-5 flex items-center gap-4 hover:border-emerald-200 transition">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg shrink-0">
                <FaCalendarCheck />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5B7083]">
                  {t("dashboard.completed_trips", "Completed")}
                </p>
                <p className="text-2xl font-extrabold text-[#172B3A] leading-tight mt-0.5">
                  {completedTrips}
                </p>
                <p className="text-[11px] font-semibold text-emerald-600 mt-0.5">
                  {t("common.saved", "Journeys Completed")}
                </p>
              </div>
            </div>

            <div className="ts-card p-5 flex items-center gap-4 hover:border-[#64B5D0]/50 transition">
              <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#176B87] flex items-center justify-center text-lg shrink-0">
                <FaWallet />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5B7083]">
                  {t("dashboard.total_budget", "Total Budget")}
                </p>
                <p className="text-2xl font-extrabold text-[#172B3A] leading-tight mt-0.5 truncate">
                  ₹{totalBudget.toLocaleString()}
                </p>
                <p className="text-[11px] font-semibold text-[#5B7083] mt-0.5 truncate">
                  ₹{remaining.toLocaleString()} remaining
                </p>
              </div>
            </div>

            <div className="ts-card p-5 flex items-center gap-4 hover:border-[#FF8A65]/50 transition">
              <div className="w-12 h-12 rounded-2xl bg-[#FFF1EC] text-[#E0643E] flex items-center justify-center text-lg shrink-0">
                <FaReceipt />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5B7083]">
                  {t("dashboard.total_spent", "Total Spent")}
                </p>
                <p className="text-2xl font-extrabold text-[#172B3A] leading-tight mt-0.5 truncate">
                  ₹{totalSpent.toLocaleString()}
                </p>
                <div className="flex items-center gap-2 mt-1.5">
                  <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ts-progress-bar ${
                        spendPct > 90
                          ? "bg-rose-500"
                          : spendPct > 70
                          ? "bg-amber-500"
                          : "bg-[#176B87]"
                      }`}
                      style={{ width: `${spendPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-[#5B7083]">{spendPct}%</span>
                </div>
              </div>
            </div>
          </>
        )}
      </section>

      {/* ── MAIN CONTENT GRID ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Upcoming Trip Cards (8 cols) */}
        <section className="lg:col-span-8 space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#172B3A]">
                {t("dashboard.upcoming_trips_title", "Upcoming Family Journeys")}
              </h2>
              <p className="text-xs text-[#5B7083] mt-0.5">
                {t("dashboard.upcoming_trips_subtitle", "Your planned adventures, dates, and budgets at a glance.")}
              </p>
            </div>

            <Link
              to="/trips"
              className="text-xs font-bold text-[#176B87] hover:text-[#115269] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>{t("dashboard.view_all_trips", "View All")}</span>
              <FaArrowRight className="text-[10px]" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[1, 2].map((i) => (
                <div key={i} className="ts-card overflow-hidden">
                  <div className="ts-skeleton h-40" />
                  <div className="p-5 space-y-3">
                    <div className="ts-skeleton h-5 w-2/3 rounded-lg" />
                    <div className="ts-skeleton h-3.5 w-1/2 rounded-lg" />
                    <div className="ts-skeleton h-9 w-full rounded-xl mt-2" />
                  </div>
                </div>
              ))}
            </div>
          ) : trips.length === 0 ? (
            <div className="ts-card p-10 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-[#E6F2F6] text-[#176B87] flex items-center justify-center text-2xl">
                <FaSuitcase />
              </div>
              <div>
                <p className="text-base font-bold text-[#172B3A]">
                  {t("dashboard.no_upcoming_trips", "No trips planned yet.")}
                </p>
                <p className="text-xs text-[#5B7083] mt-1 max-w-sm mx-auto">
                  Start by creating your first family trip or let the AI Trip Planner build a smart itinerary.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-3 pt-1">
                <Link
                  to="/trips/create"
                  className="px-5 py-2.5 bg-[#176B87] hover:bg-[#12566D] text-white rounded-xl text-xs font-bold shadow-sm transition"
                >
                  {t("dashboard.plan_new_trip", "Create Your First Trip")}
                </Link>
                <Link
                  to="/ai-planner"
                  className="px-5 py-2.5 bg-[#FFF1EC] hover:bg-[#FFE3D8] text-[#D95B34] rounded-xl text-xs font-bold transition"
                >
                  Try AI Planner
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {trips.slice(0, 4).map((trip) => {
                const title = trip.destination || trip.title || "Family Holiday";
                const img = trip.image || getDestinationImage(title, trip.id);
                const tripBudget = Number(trip.budget) || 0;
                const tripSpent = Number(trip.spent) || 0;
                const pct = tripBudget > 0 ? Math.min(100, Math.round((tripSpent / tripBudget) * 100)) : 0;
                const status = trip.status || "Upcoming";
                const memberCount =
                  trip.membersCount || (Array.isArray(trip.members) ? trip.members.length : 1);

                return (
                  <div
                    key={trip.id}
                    className="glass-card rounded-3xl overflow-hidden flex flex-col justify-between group"
                  >
                    <Link to={`/trip/${trip.id}`} className="relative h-44 overflow-hidden block bg-slate-100">
                      <img
                        src={img}
                        alt={title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#172B3A]/75 via-[#172B3A]/15 to-transparent" />

                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/92 text-[#172B3A] text-[10px] font-bold uppercase tracking-wider shadow-sm">
                        {status}
                      </span>

                      {trip.inviteCode && (
                        <button
                          onClick={(e) => handleCopyCode(e, trip)}
                          title="Copy invite code"
                          className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#172B3A]/65 hover:bg-[#172B3A]/85 backdrop-blur-md text-white text-[10px] font-mono font-bold inline-flex items-center gap-1 transition cursor-pointer"
                        >
                          {copiedId === trip.id ? (
                            <>
                              <FaCheck className="text-emerald-300" /> Copied
                            </>
                          ) : (
                            <>
                              <span>{trip.inviteCode}</span>
                              <FaCopy className="opacity-80 text-[9px]" />
                            </>
                          )}
                        </button>
                      )}

                      <div className="absolute bottom-3 left-4 right-4 text-white">
                        <h3 className="text-lg font-extrabold leading-tight line-clamp-1">
                          {title}
                        </h3>
                        <div className="flex items-center gap-3 text-[11px] text-white/85 mt-1">
                          <span className="inline-flex items-center gap-1">
                            <FaCalendarAlt className="text-[10px]" />
                            {trip.startDate || "Date TBD"}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <FaUsers className="text-[10px]" />
                            {memberCount}
                          </span>
                        </div>
                      </div>
                    </Link>

                    <div className="p-4 sm:p-5 space-y-3.5">
                      <div>
                        <div className="flex justify-between text-[11px] font-semibold mb-1.5">
                          <span className="text-[#5B7083]">Budget</span>
                          <span className="text-[#172B3A] font-bold">
                            ₹{tripBudget.toLocaleString()}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full ts-progress-bar ${
                              pct > 90 ? "bg-rose-500" : pct > 70 ? "bg-amber-500" : "bg-[#176B87]"
                            }`}
                            style={{ width: `${Math.max(pct, tripBudget > 0 ? 4 : 0)}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Link
                          to={`/trip/${trip.id}`}
                          className="flex-1 py-2.5 px-3 rounded-xl bg-[#176B87] hover:bg-[#12566D] text-white text-xs font-bold text-center transition"
                        >
                          Open Trip
                        </Link>
                        <Link
                          to={`/budget?tripId=${trip.id}`}
                          className="py-2.5 px-3.5 rounded-xl bg-[#F0F7FA] hover:bg-[#E6F2F6] text-[#176B87] text-xs font-bold transition"
                        >
                          Budget
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* RIGHT: Quick Actions, AI Assistant & Recent Expenses (4 cols) */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Quick Actions */}
          <div className="ts-card p-5 space-y-3.5">
            <h3 className="text-sm font-extrabold text-[#172B3A] tracking-tight">
              {t("dashboard.quick_actions_title", "Quick Actions")}
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                {
                  to: "/trips/create",
                  label: "New Trip",
                  icon: <FaPlus />,
                  tone: "bg-[#E6F2F6] text-[#176B87]",
                },
                {
                  to: "/budget",
                  label: "Expenses",
                  icon: <FaWallet />,
                  tone: "bg-emerald-50 text-emerald-700",
                },
                {
                  to: "/journey",
                  label: "Live Map",
                  icon: <FaMapMarkerAlt />,
                  tone: "bg-sky-50 text-sky-700",
                },
                {
                  to: "/checklist",
                  label: "Checklist",
                  icon: <FaTasks />,
                  tone: "bg-[#FFF1EC] text-[#D95B34]",
                },
              ].map((action) => (
                <Link
                  key={action.to}
                  to={action.to}
                  className="p-3 rounded-2xl border border-slate-100 bg-[#F8FAFC] hover:bg-white hover:border-[#64B5D0]/50 hover:shadow-sm transition flex flex-col gap-2 group"
                >
                  <div
                    className={`w-9 h-9 rounded-xl ${action.tone} flex items-center justify-center text-sm group-hover:scale-105 transition-transform`}
                  >
                    {action.icon}
                  </div>
                  <span className="text-xs font-bold text-[#172B3A]">{action.label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* AI Travel Assistant Card */}
          <div className="relative overflow-hidden rounded-3xl bg-[#172B3A] p-5 text-white shadow-md">
            <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-[#FF8A65]/25 blur-2xl pointer-events-none" />
            <div className="relative z-10 space-y-3">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-[10px] font-bold uppercase tracking-wider text-[#FFD1C2]">
                <FaMagic className="text-[#FF8A65]" /> Smart Planner
              </div>
              <h3 className="text-base font-extrabold leading-snug">
                Build a day-by-day itinerary in seconds
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Pick a destination, budget tier, and travel style to generate an organized schedule with estimated costs.
              </p>
              <Link
                to="/ai-planner"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF8A65] hover:bg-[#F2744D] text-white text-xs font-bold transition shadow-sm"
              >
                <span>Open AI Planner</span>
                <FaArrowRight className="text-[10px]" />
              </Link>
            </div>
          </div>

          {/* Recent Family Expenses Activity */}
          <div className="ts-card p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#172B3A]">
                {t("dashboard.recent_activity_title", "Recent Expenses")}
              </h3>
              <Link
                to="/budget"
                className="text-[11px] font-bold text-[#176B87] hover:underline"
              >
                View all
              </Link>
            </div>

            {recentExpenses.length === 0 ? (
              <div className="py-6 text-center rounded-2xl bg-[#F8FAFC] border border-dashed border-slate-200">
                <FaImages className="text-slate-300 text-xl mx-auto mb-2" />
                <p className="text-xs font-semibold text-[#5B7083]">
                  No expenses logged yet
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentExpenses.map((exp, idx) => (
                  <div
                    key={exp.id || idx}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-[#F8FAFC] transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-[#E6F2F6] text-[#176B87] flex items-center justify-center text-xs shrink-0">
                        <FaReceipt />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#172B3A] truncate">
                          {exp.title || exp.description || exp.category || "Expense"}
                        </p>
                        <p className="text-[10px] text-[#5B7083] truncate">
                          {exp.category || "General"}
                          {exp.paidBy ? ` • ${exp.paidBy}` : ""}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-[#172B3A] shrink-0">
                      ₹{Number(exp.amount || 0).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default DashboardHome;
