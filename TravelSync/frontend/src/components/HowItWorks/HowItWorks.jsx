import {
  FaMapMarkedAlt,
  FaUsers,
  FaRoute,
  FaCamera,
} from "react-icons/fa";

import { Card, Container, SectionTitle } from "../ui";

const steps = [
  {
    icon: <FaMapMarkedAlt className="text-4xl text-blue-600" />,
    title: "Create Your Trip",
    description: "Choose your destination, travel dates, and trip details.",
  },
  {
    icon: <FaUsers className="text-4xl text-green-600" />,
    title: "Invite Family",
    description: "Share the trip with family members and plan together.",
  },
  {
    icon: <FaRoute className="text-4xl text-orange-500" />,
    title: "Enjoy Your Journey",
    description:
      "Track your route, discover nearby attractions, and manage expenses.",
  },
  {
    icon: <FaCamera className="text-4xl text-pink-600" />,
    title: "Save Memories",
    description: "Store photos, notes, and unforgettable travel moments.",
  },
];

function HowItWorks() {
  return (
    <section className="py-24 bg-slate-50">
      <Container>
        <SectionTitle
          title="How TravelSync Works"
          subtitle="Planning your next family vacation has never been easier."
        />

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <Card key={index} className="text-center p-8">
              <div className="flex justify-center">{step.icon}</div>

              <h3 className="text-2xl font-semibold mt-6">
                {step.title}
              </h3>

              <p className="text-gray-600 mt-4">
                {step.description}
              </p>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default HowItWorks;