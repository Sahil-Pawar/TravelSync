import { Link } from "react-router-dom";
import { Container } from "../ui";
import heroImage from "../../assets/images/hero/hero.png";
import { FaCompass, FaStar, FaPlane, FaUsers, FaArrowRight } from "react-icons/fa";
import { useTranslation } from "react-i18next";

function Hero() {
  const token = localStorage.getItem("token");
  const { t } = useTranslation();

  return (
    <section className="relative py-20 md:py-32 overflow-hidden bg-gradient-to-b from-blue-50/80 via-white/50 to-slate-50">
      {/* Ambient Animated Mesh Orbs in Hero */}
      <div className="absolute -top-[20%] -left-[10%] w-[50vw] h-[50vw] rounded-full bg-gradient-to-br from-blue-400/20 via-indigo-400/15 to-transparent blur-[120px] pointer-events-none animate-float-slow" />
      <div className="absolute top-[30%] -right-[15%] w-[45vw] h-[45vw] rounded-full bg-gradient-to-bl from-cyan-400/20 via-sky-300/15 to-transparent blur-[100px] pointer-events-none animate-float-reverse" />

      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center relative z-10">
          {/* Left Column (7 cols) */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50/90 border border-blue-200/70 text-blue-700 text-xs font-extrabold shadow-sm tracking-wide">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
              <span>✨ {t('landing.hero_badge', 'Maharashtra & India Travel Co-pilot')}</span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.1] tracking-tight text-slate-900">
              {t('landing.hero_title', 'Sync Family & Group Trips Seamlessly')}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed mx-auto lg:mx-0">
              {t('landing.hero_subtitle', 'Real-time itinerary planner, live GPS travel companion, smart expense splitting, and shared family photo vault — built for unforgettable adventures.')}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <Link
                to={token ? "/dashboard" : "/register"}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-4 rounded-2xl font-bold text-center shadow-xl shadow-blue-500/25 transition transform hover:-translate-y-0.5"
              >
                <span>{token ? t('nav.dashboard', 'Go to Dashboard') : t('landing.start_planning', 'Start Planning Free')}</span>
                <FaArrowRight className="text-xs" />
              </Link>

              <Link
                to="/tourist"
                className="w-full sm:w-auto px-8 py-4 rounded-2xl font-bold text-slate-700 bg-white/80 hover:bg-white border border-gray-200 shadow-sm hover:shadow-md transition text-center"
              >
                {t('landing.explore_portal', 'Explore Tourist Portal')}
              </Link>
            </div>

            {/* Live Metrics Showcase */}
            <div className="grid grid-cols-3 gap-4 sm:gap-8 pt-8 border-t border-slate-200/70">
              <div className="glass-card p-3.5 sm:p-4 rounded-2xl text-center lg:text-left">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-blue-600">10K+</h2>
                <p className="text-slate-500 text-xs font-semibold mt-0.5">{t('dashboard.total_trips', 'Trips Planned')}</p>
              </div>

              <div className="glass-card p-3.5 sm:p-4 rounded-2xl text-center lg:text-left">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-indigo-600">500+</h2>
                <p className="text-slate-500 text-xs font-semibold mt-0.5">Destinations</p>
              </div>

              <div className="glass-card p-3.5 sm:p-4 rounded-2xl text-center lg:text-left">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-cyan-600">99%</h2>
                <p className="text-slate-500 text-xs font-semibold mt-0.5">Happy Travelers</p>
              </div>
            </div>
          </div>

          {/* Right Column (5 cols) */}
          <div className="lg:col-span-5 flex justify-center relative">
            <div className="relative">
              {/* Glowing Background aura */}
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/20 to-cyan-400/20 rounded-full blur-3xl transform scale-110" />

              {/* Main Graphic with slow floating animation */}
              <img
                src={heroImage}
                alt="TravelSync Itinerary Illustration"
                className="relative z-10 w-full max-w-md drop-shadow-2xl animate-float-slow select-none"
              />

              {/* Floating Highlight Card 1 */}
              <div className="absolute -top-4 -left-4 sm:-left-8 bg-white/95 backdrop-blur-xl p-3.5 rounded-2xl shadow-xl border border-white flex items-center gap-3 z-20 animate-float-reverse">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg shadow-sm">
                  ✓
                </div>
                <div>
                  <p className="text-xs font-extrabold text-slate-800">{t('landing.feature_itinerary_title', 'Itinerary Synced')}</p>
                  <p className="text-[10px] text-gray-400 font-medium">All members up-to-date</p>
                </div>
              </div>

              {/* Floating Highlight Card 2 */}
              <div className="absolute -bottom-6 -right-4 sm:-right-6 bg-white/95 backdrop-blur-xl p-3.5 rounded-2xl shadow-xl border border-white flex items-center gap-3 z-20 animate-float-slow">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg shadow-sm">
                  <FaPlane />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-slate-800">Lonavala &amp; Mahabaleshwar</p>
                  <p className="text-[10px] text-blue-600 font-bold">15 Aug — 22 Aug</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default Hero;