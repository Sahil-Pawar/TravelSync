const filters = [
  "All",
  "Upcoming",
  "Planning",
  "Completed",
];

function TripFilters() {
  return (
    <div className="flex flex-wrap gap-3 mt-8">

      {filters.map((filter) => (
        <button
          key={filter}
          className="px-5 py-2 rounded-full border hover:bg-blue-600 hover:text-white transition"
        >
          {filter}
        </button>
      ))}

    </div>
  );
}

export default TripFilters;