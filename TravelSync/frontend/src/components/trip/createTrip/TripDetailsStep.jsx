function TripDetailsStep({ formData, setFormData }) {
  return (
    <div className="space-y-6">

      {/* Destination */}
      <div>
        <label className="block font-medium text-gray-700">
          Destination
        </label>

        <input
          type="text"
          placeholder="e.g. Goa, Manali, Jaipur"
          className="w-full mt-2 border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={formData.destination}
          onChange={(e) =>
            setFormData({
              ...formData,
              destination: e.target.value,
            })
          }
        />
      </div>

      {/* Description */}
      <div>
        <label className="block font-medium text-gray-700">
          Description
        </label>

        <textarea
          placeholder="Tell us something about your trip..."
          rows={4}
          className="w-full mt-2 border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={formData.description}
          onChange={(e) =>
            setFormData({
              ...formData,
              description: e.target.value,
            })
          }
        />
      </div>

      {/* Dates */}
      <div className="grid md:grid-cols-2 gap-6">

        {/* Start Date */}
        <div>
          <label className="block font-medium text-gray-700">
            Start Date
          </label>

          <input
            type="date"
            className="w-full mt-2 border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={formData.startDate}
            onChange={(e) =>
              setFormData({
                ...formData,
                startDate: e.target.value,
              })
            }
          />
        </div>

        {/* End Date */}
        <div>
          <label className="block font-medium text-gray-700">
            End Date
          </label>

          <input
            type="date"
            className="w-full mt-2 border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={formData.endDate}
            onChange={(e) =>
              setFormData({
                ...formData,
                endDate: e.target.value,
              })
            }
          />
        </div>

      </div>

      {/* Budget */}
      <div>
        <label className="block font-medium text-gray-700">
          Budget
        </label>

        <div className="relative mt-2">

          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
            ₹
          </span>

          <input
            type="number"
            min="0"
            placeholder="Enter your budget"
            className="w-full border border-gray-300 rounded-xl p-3 pl-9 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={formData.budget}
            onChange={(e) =>
              setFormData({
                ...formData,
                budget: e.target.value,
              })
            }
          />

        </div>
      </div>

    </div>
  );
}

export default TripDetailsStep;