import { useTranslation } from "react-i18next";
import TripCard from "./TripCard";

function TripList({ trips }) {
  const { t } = useTranslation();

  if (!trips || trips.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-3xl border border-gray-100 p-8">
        <h2 className="text-xl font-bold text-gray-700">
          {t('trips.no_trips_found', 'No trips found')}
        </h2>
        <p className="text-gray-400 text-xs mt-2">
          {t('dashboard.no_upcoming_trips', 'Create your first trip to get started.')}
        </p>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8 mt-8">
      {trips.map((trip) => (
        <TripCard
          key={trip.id}
          trip={trip}
        />
      ))}
    </div>
  );
}

export default TripList;