import DestinationCard from "./DestinationCard";
import { Container, SectionTitle } from "../ui";
import destinations from "../../data/destinations";

function Destinations() {
  return (
    <section className="py-24">
      <Container>
        <SectionTitle
          title="Popular Destinations"
          subtitle="Explore the most loved travel destinations across India."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {destinations.map((destination) => (
            <DestinationCard
              key={destination.id}
              destination={destination}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}

export default Destinations;