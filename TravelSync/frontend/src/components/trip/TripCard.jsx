import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaUsers,
  FaArrowRight,
  FaTicketAlt,
} from "react-icons/fa";

function TripCard({ trip }) {
  const { t } = useTranslation();

  const title = trip.title || trip.destination || t('trips.field_destination_placeholder', 'Family Vacation');
  const location = trip.location || trip.destination || "Maharashtra, India";
  const status = trip.status || "Upcoming";
  const budget = Number(trip.budget) || 0;
  const spent = Number(trip.spent) || 0;
  const progress = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
  const members = trip.membersCount || (Array.isArray(trip.members) ? trip.members.length : 1);
  const startDate = trip.startDate || t('common.upcoming', 'Upcoming');

  const defaultImages = [
    "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=600&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=600&auto=format&fit=crop&q=80",
  ];
  const image = trip.image || defaultImages[Math.abs(Number(trip.id || 1)) % defaultImages.length];

  const statusColors = {
    Upcoming: "bg-blue-600/90 text-white border-white/20",
    Planning: "bg-amber-500/90 text-white border-white/20",
    Completed: "bg-emerald-600/90 text-white border-white/20",
    Active: "bg-emerald-600/90 text-white border-white/20",
  };

  return (
    <div className="glass-card group overflow-hidden rounded-3xl border border-white/80 shadow-md hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between">
      {/* Image Container */}
      <div className="relative overflow-hidden h-52 bg-slate-100">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-black/20" />

        {/* Status Badge */}
        <div className="absolute bottom-3 left-4">
          <span
            className={`px-3 py-1 rounded-full text-[11px] font-extrabold tracking-wider uppercase backdrop-blur-md border shadow-md ${
              statusColors[status] || "bg-blue-600/90 text-white"
            }`}
          >
            {status}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800 line-clamp-1 group-hover:text-blue-600 transition-colors">
            {title}
          </h2>

          <div className="flex items-center gap-1.5 mt-1.5 text-slate-500 text-xs font-medium">
            <FaMapMarkerAlt className="text-blue-500" />
            <span>{location}</span>
          </div>

          <div className="flex justify-between mt-5 text-slate-600 text-xs font-semibold">
            <div className="flex items-center gap-1.5">
              <FaCalendarAlt className="text-slate-400" />
              <span>{startDate}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <FaUsers className="text-slate-400" />
              <span>{members} {t('common.members', 'Members')}</span>
            </div>
          </div>

          {/* Budget Progress */}
          <div className="mt-5 pt-4 border-t border-gray-100">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-slate-500 font-medium">{t('dashboard.budget_overview_title', 'Budget Utilized')}</span>
              <span className="font-extrabold text-slate-800">
                ₹{spent.toLocaleString()} / ₹{budget.toLocaleString()}
              </span>
            </div>

            <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden p-0.5">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  progress > 90
                    ? "bg-red-500"
                    : progress > 70
                    ? "bg-amber-500"
                    : "bg-gradient-to-r from-blue-500 to-cyan-500"
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 pt-2 flex gap-2">
          <Link
            to={`/trip/${trip.id}`}
            className="flex-1 flex items-center justify-center gap-1.5 bg-slate-900 group-hover:bg-blue-600 text-white py-2.5 rounded-2xl font-bold text-xs shadow-md transition-all duration-300"
          >
            <span>{t('trips.trip_details_title', 'View Details')}</span>
            <FaArrowRight className="text-[10px] transform group-hover:translate-x-0.5 transition-transform" />
          </Link>
          <Link
            to={`/tourist?tripId=${trip.id}`}
            className="flex-none flex items-center justify-center gap-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 px-3 py-2.5 rounded-2xl font-bold text-xs transition-colors"
            title="View Family Travel Pass"
          >
            <FaTicketAlt className="text-xs text-emerald-600" />
            <span>Pass</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default TripCard;