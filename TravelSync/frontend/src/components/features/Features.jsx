import {
  FaMapMarkedAlt,
  FaWallet,
  FaUsers,
  FaCamera,
  FaRoute,
  FaRobot,
} from "react-icons/fa";

const features = [
  {
    icon: <FaMapMarkedAlt size={40} className="text-blue-600" />,
    title: "Smart Trip Planning",
    desc: "Create detailed itineraries with AI-powered recommendations.",
  },
  {
    icon: <FaWallet size={40} className="text-green-600" />,
    title: "Expense Tracking",
    desc: "Manage travel budgets and split expenses with family.",
  },
  {
    icon: <FaUsers size={40} className="text-orange-500" />,
    title: "Family Collaboration",
    desc: "Invite family members and plan together in real time.",
  },
  {
    icon: <FaCamera size={40} className="text-pink-600" />,
    title: "Travel Memories",
    desc: "Save photos, notes and memorable moments from every trip.",
  },
  {
    icon: <FaRoute size={40} className="text-purple-600" />,
    title: "Journey Tracking",
    desc: "Track every stop and visualize your travel route.",
  },
  {
    icon: <FaRobot size={40} className="text-cyan-600" />,
    title: "AI Assistant",
    desc: "Get personalized travel suggestions throughout your journey.",
  },
];

function Features() {
  return (
    <section className="bg-slate-50 py-24">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center">
          <h2 className="text-5xl font-bold">
            Everything You Need for a Perfect Trip
          </h2>

          <p className="mt-6 text-gray-600 text-lg max-w-3xl mx-auto">
            TravelSync brings planning, budgeting, navigation, collaboration,
            and memories together in one platform.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mt-16">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl shadow-md p-8 hover:shadow-xl transition duration-300"
            >
              {feature.icon}

              <h3 className="text-2xl font-semibold mt-6">
                {feature.title}
              </h3>

              <p className="text-gray-600 mt-4">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Features;