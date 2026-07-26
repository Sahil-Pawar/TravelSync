import DestinationCard from "./DestinationCard";

const destinations = [
  {
    id: 1,
    name: "Goa",
    location: "India",
    rating: "4.8",
    description: "Beautiful beaches and vibrant nightlife.",
    image: "https://picsum.photos/600/400?random=1",
  },
  {
    id: 2,
    name: "Manali",
    location: "Himachal Pradesh",
    rating: "4.9",
    description: "Snow-covered mountains and adventure sports.",
    image: "https://picsum.photos/600/400?random=2",
  },
  {
    id: 3,
    name: "Jaipur",
    location: "Rajasthan",
    rating: "4.7",
    description: "Historic forts and royal palaces.",
    image: "https://picsum.photos/600/400?random=3",
  },
];

function Destinations() {
  return (
    <section className="py-24">
      <div className="max-w-7xl mx-auto px-6">

        <div className="text-center">
          <h2 className="text-5xl font-bold">
            Popular Destinations
          </h2>

          <p className="mt-5 text-gray-600">
            Explore the most loved travel destinations.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mt-16">
          {destinations.map((destination) => (
            <DestinationCard
              key={destination.id}
              destination={destination}
            />
          ))}
        </div>

      </div>
    </section>
  );
}

export default Destinations;