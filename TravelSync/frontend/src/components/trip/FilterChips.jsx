import { useTranslation } from "react-i18next";

function FilterChips({ activeFilter = "All", onSelectFilter }) {
  const { t } = useTranslation();

  const filterKeys = [
    { key: "All", label: t('trips.filter_all', 'All') },
    { key: "Upcoming", label: t('trips.filter_upcoming', 'Upcoming') },
    { key: "Active", label: t('trips.filter_active', 'Active') },
    { key: "Completed", label: t('trips.filter_completed', 'Completed') },
  ];

  return (
    <div className="flex flex-wrap gap-2.5">
      {filterKeys.map((item) => {
        const isActive = activeFilter.toLowerCase() === item.key.toLowerCase();
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onSelectFilter && onSelectFilter(item.key)}
            className={`px-5 py-2 rounded-full font-bold text-xs sm:text-sm transition-all duration-200 ${
              isActive
                ? "bg-blue-600 text-white shadow-sm shadow-blue-500/20"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-slate-50"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export default FilterChips;