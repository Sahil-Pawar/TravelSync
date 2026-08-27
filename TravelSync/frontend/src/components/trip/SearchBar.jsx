import { FaSearch } from "react-icons/fa";
import { useTranslation } from "react-i18next";

function SearchBar({ value, onChange }) {
  const { t } = useTranslation();

  return (
    <div className="relative flex-1">
      <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
      <input
        type="text"
        placeholder={t('trips.search_trips_placeholder', 'Search destinations, trip titles, locations...')}
        value={value}
        onChange={(e) => onChange && onChange(e.target.value)}
        className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm shadow-sm font-medium"
      />
    </div>
  );
}

export default SearchBar;