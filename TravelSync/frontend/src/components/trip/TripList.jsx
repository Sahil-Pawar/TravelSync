import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { FaSuitcase, FaPlus } from "react-icons/fa";
import TripCard from "./TripCard";

function TripList({ trips }) {
  const { t } = useTranslation();

  if (!trips || trips.length === 0) {
    return (
      <div className="ts-card text-center py-16 px-6 space-y-3">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E6F2F6] text-[#176B87] flex items-center justify-center text-xl">
          <FaSuitcase />
        </div>
        <h2 className="text-lg font-extrabold text-[#172B3A]">
          {t("trips.no_trips_found", "No trips found")}
        </h2>
        <p className="text-[#5B7083] text-xs max-w-sm mx-auto">
          {t("dashboard.no_upcoming_trips", "Try adjusting your filters or create your next family journey.")}
        </p>
        <div className="pt-2">
          <Link
            to="/trips/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#176B87] hover:bg-[#12566D] text-white text-xs font-bold shadow-sm transition"
          >
            <FaPlus className="text-[10px]" />
            <span>{t("trips.create_trip_btn", "Create Trip")}</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {trips.map((trip) => (
        <TripCard key={trip.id} trip={trip} />
      ))}
    </div>
  );
}

export default TripList;
