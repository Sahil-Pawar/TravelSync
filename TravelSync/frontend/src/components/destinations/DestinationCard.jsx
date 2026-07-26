import { FaMapMarkerAlt, FaStar } from "react-icons/fa";
import { Card, Button } from "../ui";

function DestinationCard({ destination }) {
  return (
    <Card className="overflow-hidden p-0 hover:shadow-xl transition-all duration-300">
      {/* Image */}
      <img
        src={destination.image}
        alt={destination.name}
        className="w-full h-56 object-cover"
      />

      {/* Content */}
      <div className="p-6">
        {/* Title & Rating */}
        <div className="flex justify-between items-center">
          <h3 className="text-2xl font-bold">
            {destination.name}
          </h3>

          <div className="flex items-center gap-1 text-yellow-500">
            <FaStar />
            <span>{destination.rating}</span>
          </div>
        </div>

        {/* Location */}
        <div className="flex items-center gap-2 mt-3 text-gray-600">
          <FaMapMarkerAlt className="text-blue-600" />
          <span>{destination.location}</span>
        </div>

        {/* Description */}
        <p className="mt-4 text-gray-600">
          {destination.description}
        </p>

        {/* Button */}
        <div className="mt-6">
          <Button>
            Explore Destination
          </Button>
        </div>
      </div>
    </Card>
  );
}

export default DestinationCard;