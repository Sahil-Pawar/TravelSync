import { useState } from "react";
import { Link } from "react-router-dom";
import { FaPlus, FaUserPlus, FaSuitcase } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import JoinTripModal from "./JoinTripModal";

function TripHeader({ onTripJoined }) {
  const [isJoinOpen, setIsJoinOpen] = useState(false);
  const { t } = useTranslation();

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100 inline-flex items-center gap-1.5 mb-2">
            <FaSuitcase className="text-blue-500" /> {t('common.app_tagline', 'Family Journeys')}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
            {t('trips.explore_title', 'Explore Trips')}
          </h1>
          <p className="text-gray-500 text-xs sm:text-sm mt-1">
            {t('trips.explore_subtitle', 'Plan, organize, and collaborate on family journeys and group vacations seamlessly.')}
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => setIsJoinOpen(true)}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl font-bold text-xs sm:text-sm shadow-sm transition"
          >
            <FaUserPlus className="text-blue-600" />
            <span>{t('trips.join_code_btn', 'Join with Code')}</span>
          </button>

          <Link
            to="/trips/create"
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 transition transform hover:-translate-y-0.5"
          >
            <FaPlus />
            <span>{t('trips.create_trip_btn', 'Create Trip')}</span>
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