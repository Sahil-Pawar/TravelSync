import {
  FaMapMarkedAlt,
  FaWallet,
  FaUsers,
  FaCamera,
  FaRoute,
  FaRobot,
} from "react-icons/fa";
import { Card, Container, SectionTitle } from "../ui";
import { useTranslation } from "react-i18next";

function Features() {
  const { t } = useTranslation();

  const features = [
    {
      icon: <FaMapMarkedAlt size={40} className="text-blue-600" />,
      title: t('landing.feature_itinerary_title', 'Smart Trip Planning'),
      desc: t('landing.feature_itinerary_desc', 'Create detailed itineraries with real-time sync across all members.'),
    },
    {
      icon: <FaWallet size={40} className="text-green-600" />,
      title: t('landing.feature_budget_title', 'Expense Tracking & Splitwise'),
      desc: t('landing.feature_budget_desc', 'Manage travel budgets, track spending, and split expenses equitably.'),
    },
    {
      icon: <FaUsers size={40} className="text-orange-500" />,
      title: t('landing.feature_checklist_title', 'Smart Packing Checklist'),
      desc: t('landing.feature_checklist_desc', 'Categorized packing lists for clothes, medicines, and documents.'),
    },
    {
      icon: <FaCamera size={40} className="text-pink-600" />,
      title: t('landing.feature_memories_title', 'Travel Memories Vault'),
      desc: t('landing.feature_memories_desc', 'Upload and preserve high-res family trip memories and albums.'),
    },
    {
      icon: <FaRoute size={40} className="text-purple-600" />,
      title: t('landing.feature_gps_title', 'Live Journey & GPS Sync'),
      desc: t('landing.feature_gps_desc', 'Live vehicle convoy tracking, battery saver mode, and SOS alerts.'),
    },
    {
      icon: <FaRobot size={40} className="text-cyan-600" />,
      title: t('landing.features_badge', 'Family & Group Travel Co-pilot'),
      desc: t('landing.hero_subtitle', 'Built for families and groups traveling smarter together.'),
    },
  ];

  return (
    <section id="features" className="bg-slate-50 py-24">
      <Container>
        <SectionTitle
          title={t('landing.features_title', 'Everything You Need for Group Travel')}
          subtitle={t('landing.hero_subtitle', 'TravelSync brings planning, budgeting, navigation, collaboration, and memories together in one platform.')}
        />

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mt-16">
          {features.map((feature, index) => (
            <Card key={index} className="p-8 hover:shadow-xl transition-shadow rounded-3xl border border-gray-100">
              {feature.icon}
              <h3 className="text-2xl font-bold text-slate-800 mt-6">{feature.title}</h3>
              <p className="text-gray-600 mt-3 text-sm leading-relaxed">{feature.desc}</p>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default Features;