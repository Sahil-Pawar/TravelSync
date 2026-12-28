import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaUsers,
  FaArrowRight,
} from "react-icons/fa";
import { getDestinationImage } from "../../utils/destinationImages";

function TripCard({ trip }) {
  const { t } = useTranslation();

  const title =
    trip.title ||
    trip.destination ||
    t("trips.field_destination_placeholder", "Family Vacation");
  const location = trip.location || trip.destination || "India";
  const status = trip.status || "Upcoming";
  const budget = Number(trip.budget) || 0;
  const spent = Number(trip.spent) || 0;
  const progress =
    budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
  const members =
    trip.membersCount ||
    (Array.isArray(trip.members) ? trip.members.length : 1);
  const startDate = trip.startDate || t("common.upcoming", "Upcoming");
  const image = trip.image || getDestinationImage(`${title} ${location}`, trip.id);

  const statusStyles = {
    Upcoming: "bg-white/95 text-[#176B87]",
    Planning: "bg-[#FFF1EC] text-[#D95B34]",
    Completed: "bg-emerald-50 text-emerald-700",
    Active: "bg-emerald-500 text-white",
  };

  return (
    <div className="glass-card group overflow-hidden rounded-3xl flex flex-col justify-between">
      {/* Cover Image */}
      <Link
        to={`/trip/${trip.id}`}
        className="relative block overflow-hidden h-52 bg-slate-100"
      >
        <img
          src={image}
          alt={title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#172B3A]/70 via-transparent to-black/10" />

        <div className="absolute top-3.5 left-3.5">
          <span
            className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase shadow-sm ${
              statusStyles[status] || "bg-white/95 text-[#176B87]"
            }`}
          >
            {status}
          </span>
        </div>

        <div className="absolute bottom-3 left-4 right-4 text-white">
          <h2 className="text-xl font-extrabold line-clamp-1 leading-tight">
            {title}
          </h2>
          <div className="flex items-center gap-1.5 mt-1 text-white/85 text-xs font-medium">
            <FaMapMarkerAlt className="text-[#FF8A65] text-[11px]" />
            <span className="truncate">{location}</span>
          </div>
        </div>
      </Link>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex justify-between text-[#5B7083] text-xs font-semibold">
            <div className="flex items-center gap-1.5">
              <FaCalendarAlt className="text-[#64B5D0]" />
              <span>{startDate}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <FaUsers className="text-[#64B5D0]" />
              <span>
                {members} {t("common.members", "Members")}
              </span>
            </div>
          </div>

          {/* Budget Progress */}
          <div className="pt-3 border-t border-slate-100">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-[#5B7083] font-medium">
                {t("dashboard.budget_overview_title", "Budget")}
              </span>
              <span className="font-bold text-[#172B3A]">
                ₹{spent.toLocaleString()}{" "}
                <span className="text-slate-400 font-medium">
                  / ₹{budget.toLocaleString()}
                </span>
              </span>
            </div>

            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full ts-progress-bar ${
                  progress > 90
                    ? "bg-rose-500"
                    : progress > 70
                    ? "bg-amber-500"
                    : "bg-gradient-to-r from-[#176B87] to-[#64B5D0]"
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Action */}
        <Link
          to={`/trip/${trip.id}`}
          className="w-full flex items-center justify-center gap-2 bg-[#172B3A] group-hover:bg-[#176B87] text-white py-2.5 rounded-xl font-bold text-xs shadow-sm transition-colors duration-200"
        >
          <span>{t("trips.trip_details_title", "View Details")}</span>
          <FaArrowRight className="text-[10px] transform group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  );
}

export default TripCard;
