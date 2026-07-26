import { FaMapMarkerAlt, FaStar } from "react-icons/fa";

function DestinationCard({ destination }) {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition duration-300">
      <img
        src={destination.image}
        alt={destination.name}
        className="w-full h-56 object-cover"
      />

      <div className="p-6">
        <div className="flex justify-between items-center">
          <h3 className="text-2xl font-bold">{destination.name}</h3>

          <div className="flex items-center gap-1 text-yellow-500">
            <FaStar />
            <span>{destination.rating}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-3 text-gray-600">
          <FaMapMarkerAlt />
          <span>{destination.location}</span>
        </div>

        <p className="mt-4 text-gray-500">
          {destination.description}
        </p>

        <button className="mt-6 bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700">
          Explore
        </button>
      </div>
    </div>
  );
}

export default DestinationCard;