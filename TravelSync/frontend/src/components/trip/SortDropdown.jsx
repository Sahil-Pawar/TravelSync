import { useTranslation } from "react-i18next";

function SortDropdown({ value, onChange }) {
  const { t } = useTranslation();

  return (
    <select
      value={value}
      onChange={(e) => onChange && onChange(e.target.value)}
      className="px-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium text-gray-700 shadow-sm"
    >
      <option value="newest">{t('trips.sort_newest', 'Sort by: Newest First')}</option>
      <option value="oldest">{t('trips.sort_oldest', 'Sort by: Oldest First')}</option>
      <option value="budget-desc">{t('trips.sort_budget_high', 'Budget: High to Low')}</option>
      <option value="budget-asc">{t('trips.sort_budget_low', 'Budget: Low to High')}</option>
      <option value="destination">{t('trips.sort_destination', 'Destination (A-Z)')}</option>
    </select>
  );
}

export default SortDropdown;