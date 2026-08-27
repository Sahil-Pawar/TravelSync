const trips = [
  {
    id: 1,
    destination: "Goa",
    date: "15 Aug 2026",
    daysLeft: 18,
  },
  {
    id: 2,
    destination: "Manali",
    date: "28 Sep 2026",
    daysLeft: 62,
  },
];

function TripCalendar() {
  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
      <h2 className="text-2xl font-bold">
        Upcoming Schedule
      </h2>

      <p className="text-gray-500 mt-1">
        Your next planned journeys
      </p>

      <div className="mt-8 space-y-5">
        {trips.map((trip) => (
          <div
            key={trip.id}
            className="flex items-center justify-between border rounded-2xl p-5 hover:border-blue-500 transition"
          >
            <div>
              <h3 className="font-semibold text-lg">
                {trip.destination}
              </h3>

              <p className="text-gray-500">
                {trip.date}
              </p>
            </div>

            <div className="text-right">
              <h4 className="text-blue-600 font-bold text-xl">
                {trip.daysLeft}
              </h4>

              <p className="text-gray-400 text-sm">
                Days Left
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TripCalendar;