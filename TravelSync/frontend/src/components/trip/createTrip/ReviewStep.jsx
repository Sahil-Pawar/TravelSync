function ReviewStep({ formData }) {
  return (
    <div className="space-y-6">

      <h2 className="text-2xl font-bold">
        Review Your Trip
      </h2>

      <p className="text-gray-500">
        Please check your trip details before creating the trip.
      </p>

      <div className="border rounded-2xl p-6 space-y-5">

        {/* Destination */}
        <div>
          <p className="text-sm text-gray-500">
            Destination
          </p>

          <p className="font-semibold text-lg">
            {formData.destination || "Not specified"}
          </p>
        </div>

        {/* Description */}
        <div>
          <p className="text-sm text-gray-500">
            Description
          </p>

          <p className="font-medium">
            {formData.description || "No description provided"}
          </p>
        </div>

        {/* Dates */}
        <div className="grid md:grid-cols-2 gap-5">

          <div>
            <p className="text-sm text-gray-500">
              Start Date
            </p>

            <p className="font-semibold">
              {formData.startDate || "Not selected"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              End Date
            </p>

            <p className="font-semibold">
              {formData.endDate || "Not selected"}
            </p>
          </div>

        </div>

        {/* Budget */}
        <div>
          <p className="text-sm text-gray-500">
            Budget
          </p>

          <p className="font-semibold text-lg">
            ₹ {formData.budget || "0"}
          </p>
        </div>

        {/* Members */}
        <div>

          <p className="text-sm text-gray-500">
            Travel Members
          </p>

          {formData.members.length === 0 ? (
            <p className="text-gray-400 mt-1">
              No additional members
            </p>
          ) : (
            <ul className="list-disc ml-6 mt-2 space-y-1">

              {formData.members.map((member, index) => (
                <li key={index}>
                  {member}
                </li>
              ))}

            </ul>
          )}

        </div>

      </div>

    </div>
  );
}

export default ReviewStep;