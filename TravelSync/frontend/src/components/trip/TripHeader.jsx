import { useState } from "react";
import { Link } from "react-router-dom";
import { FaPlus, FaUserPlus, FaCompass } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import JoinTripModal from "./JoinTripModal";

function TripHeader({ onTripJoined }) {
  const [isJoinOpen, setIsJoinOpen] = useState(false);
  const { t } = useTranslation();

  return (
    <>
      <div className="ts-card p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#176B87] bg-[#E6F2F6] px-3 py-1 rounded-full inline-flex items-center gap-1.5 mb-2">
            <FaCompass className="text-[#176B87]" /> {t("common.app_tagline", "Family Journeys")}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172B3A] tracking-tight">
            {t("trips.explore_title", "My Trips")}
          </h1>
          <p className="text-[#5B7083] text-xs sm:text-sm mt-1">
            {t(
              "trips.explore_subtitle",
              "Plan, organize, and collaborate on family journeys seamlessly."
            )}
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={() => setIsJoinOpen(true)}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 bg-white border border-slate-200 text-[#172B3A] hover:bg-[#F0F7FA] hover:border-[#64B5D0] px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition cursor-pointer"
          >
            <FaUserPlus className="text-[#176B87]" />
            <span>{t("trips.join_code_btn", "Join with Code")}</span>
          </button>

          <Link
            to="/trips/create"
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 bg-[#176B87] hover:bg-[#12566D] text-white px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-sm shadow-[#176B87]/20 transition active:scale-[0.98]"
          >
            <FaPlus className="text-xs" />
            <span>{t("trips.create_trip_btn", "Create Trip")}</span>
          </Link>
        </div>
      </div>

      <JoinTripModal
        isOpen={isJoinOpen}
        onClose={() => setIsJoinOpen(false)}
        onJoined={onTripJoined}
      />
    </>
  );
}

export default TripHeader;
