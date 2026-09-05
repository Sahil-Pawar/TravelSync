import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  FaSuitcase,
  FaFileInvoiceDollar,
  FaQrcode,
  FaCheckCircle,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaHotel,
  FaCar,
  FaUtensils,
  FaUserTie,
  FaPhoneAlt,
  FaShieldAlt,
  FaPrint,
  FaTimes,
  FaBell,
  FaExclamationTriangle,
  FaSignOutAlt,
  FaCheck,
  FaCompass,
  FaChevronRight,
  FaTicketAlt,
  FaGlobe,
} from "react-icons/fa";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { getTrips, getTripMembers } from "../../api/tripApi";
import { getTripItinerary } from "../../api/itineraryApi";
import expenseApi from "../../api/expenseApi";
import TripGuidelines from "../../components/trip/TripGuidelines";

function TouristPortal() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const targetTripId = searchParams.get("tripId");
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const nextLang = i18n.language === 'en' ? 'mr' : 'en';
    i18n.changeLanguage(nextLang);
    toast.success(nextLang === 'mr' ? "भाषा मराठीवर बदलली! 🚩" : "Language switched to English! 🌐");
  };

  const passengerName =
    localStorage.getItem("userName") ||
    localStorage.getItem("userEmail")?.split("@")[0] ||
    "Priya Sharma";
  const passengerEmail = localStorage.getItem("userEmail") || "tourist@travelsync.com";

  const [tours, setTours] = useState([]);
  const [selectedTour, setSelectedTour] = useState(null);
  const [members, setMembers] = useState([]);
  const [tripLead, setTripLead] = useState(null);
  const [itinerary, setItinerary] = useState([]);
  const [payments, setPayments] = useState([]);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);

  // Load booked tours from real database & handle URL tripId
  useEffect(() => {
    getTrips()
      .then((res) => {
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          setTours(res.data);
          if (targetTripId) {
            const found = res.data.find((t) => String(t.id) === String(targetTripId));
            setSelectedTour(found || res.data[0]);
          } else {
            setSelectedTour(res.data[0]);
          }
        } else {
          // Default mock trip if DB is empty
          const mock = {
            id: 1,
            title: "Mahabaleshwar Family Strawberry Getaway",
            destination: "Mahabaleshwar Family Strawberry Getaway",
            startDate: "2026-09-05",
            endDate: "2026-09-08",
            budget: 25000,
            inviteCode: "FAM-7721",
            organizerName: "Rohan Sharma (Family Trip Lead)",
          };
          setTours([mock]);
          setSelectedTour(mock);
        }
      })
      .catch(() => {
        const mock = {
          id: 1,
          title: "Mahabaleshwar Family Strawberry Getaway",
          destination: "Mahabaleshwar Family Strawberry Getaway",
          startDate: "2026-09-05",
          endDate: "2026-09-08",
          budget: 25000,
          inviteCode: "FAM-7721",
          organizerName: "Rohan Sharma (Family Trip Lead)",
        };
        setTours([mock]);
        setSelectedTour(mock);
      });
  }, [targetTripId]);

  // Fetch detailed trip info (members, leader, itinerary, payments) when selectedTour changes
  useEffect(() => {
    if (!selectedTour || !selectedTour.id || selectedTour.id === 1) return;

    // 1. Fetch Members & Leader
    getTripMembers(selectedTour.id)
      .then((res) => {
        if (res.data && Array.isArray(res.data)) {
          setMembers(res.data);
          const organizer = res.data.find(
            (m) => m.role === "ORGANIZER" || m.role === "LEADER"
          );
          if (organizer) {
            setTripLead({
              name: organizer.fullName || organizer.email?.split("@")[0],
              email: organizer.email,
              role: "Primary Trip Lead",
            });
          }
        }
      })
      .catch((err) => console.error("Failed to load members:", err));

    // 2. Fetch Itinerary items
    getTripItinerary(selectedTour.id)
      .then((res) => {
        if (res.data && Array.isArray(res.data)) {
          setItinerary(res.data);
        }
      })
      .catch((err) => console.error("Failed to load itinerary:", err));

    // 3. Fetch Payments
    expenseApi
      .getPaymentsByTrip(selectedTour.id)
      .then((res) => {
        if (res.data && Array.isArray(res.data)) {
          setPayments(res.data);
        }
      })
      .catch(() => {});
  }, [selectedTour]);

  const packagePrice = selectedTour?.budget ? Number(selectedTour.budget) : 0;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userName");
    localStorage.removeItem("userRole");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      {/* Top Passenger Navbar */}
      <header className="bg-white/90 backdrop-blur-xl border-b border-slate-200 sticky top-0 z-30 px-4 sm:px-8 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center text-xl font-bold shadow-md shadow-emerald-500/20">
            <FaCompass />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-black text-slate-900 tracking-tight">{t('common.app_name', 'TravelSync')}</h1>
              <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                {t('tourist.portal_title', 'Tourist Portal')}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-semibold">
              Passenger: {passengerName} ({passengerEmail})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Language Switcher */}
          <button
            onClick={toggleLanguage}
            aria-label="Toggle Language"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 text-xs font-bold transition border border-slate-200"
            title="Switch Language / भाषा बदला"
          >
            <FaGlobe className="text-emerald-600 text-xs" />
            <span>{i18n.language === 'en' ? 'मराठी' : 'EN'}</span>
          </button>

          <button
            onClick={() => setIsInvoiceOpen(true)}
            className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition shadow-sm"
          >
            <FaFileInvoiceDollar /> {t('tourist.view_invoice', 'My Tax Invoice')}
          </button>

          <button
            onClick={handleLogout}
            className="p-2 text-slate-500 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition text-sm font-bold flex items-center gap-1.5"
            title="Sign Out"
          >
            <FaSignOutAlt /> <span className="hidden sm:inline text-xs">{t('common.logout', 'Sign Out')}</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        {/* Trip Selector Bar */}
        {tours.length > 1 && (
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-slate-700 font-bold text-sm">
              <FaSuitcase className="text-emerald-600" />
              <span>Select Active Family Trip:</span>
            </div>
            <select
              value={selectedTour?.id || ""}
              onChange={(e) => {
                const found = tours.find((t) => String(t.id) === String(e.target.value));
                if (found) {
                  setSelectedTour(found);
                  setSearchParams({ tripId: found.id });
                }
              }}
              className="bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold rounded-xl px-3.5 py-2 outline-none focus:ring-2 focus:ring-emerald-500 transition w-full sm:w-auto"
            >
              {tours.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title || t.destination} ({t.startDate || "Upcoming"})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* =================================================================== */}
        {/* TOURIST HERO CARD */}
        {/* =================================================================== */}
        <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-teal-950 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden border border-slate-800">
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-emerald-300 bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 rounded-full flex items-center gap-1.5 w-max">
                <FaCheckCircle className="text-emerald-400" /> Confirmed Family Member Pass
              </span>
              <h2 className="text-2xl sm:text-4xl font-black mt-3 tracking-tight">
                {selectedTour?.destination || selectedTour?.title || "Family Holiday"}
              </h2>
              <p className="text-slate-300 text-xs sm:text-sm mt-1 flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1">
                  <FaCalendarAlt className="text-emerald-400" /> Trip Dates: {selectedTour?.startDate || "Upcoming"}
                </span>
                <span>•</span>
                <span>Invite Code: <strong className="font-mono text-white">{selectedTour?.inviteCode || "TRIP-2026"}</strong></span>
                <span>•</span>
                <span className="text-emerald-300 font-semibold">Shared Family Pass</span>
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/10 text-right space-y-1">
              <span className="text-[11px] text-slate-300 uppercase block font-bold">Total Family Trip Budget</span>
              <span className="text-2xl font-black text-emerald-400 block">
                ₹{packagePrice.toLocaleString()}
              </span>
              <span className="text-xs text-slate-300">
                Allocated for Group Expenses
              </span>
            </div>
          </div>
        </div>

        {/* =================================================================== */}
        {/* TRIP OVERVIEW / INFO ROW */}
        {/* =================================================================== */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Total Budget */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
            <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">
              Total Family Trip Budget
            </span>
            <h3 className="text-2xl font-black text-slate-800 mt-1">₹{packagePrice.toLocaleString()}</h3>
            <p className="text-xs text-emerald-600 font-semibold mt-1">Shared Family Expenses Limit</p>
          </div>

          {/* Travel Style / Description */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
            <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">
              Travel Plan / Style
            </span>
            <h3 className="text-lg font-black text-slate-800 mt-1 line-clamp-1">
              {selectedTour?.description || "Family Vacation & Adventure"}
            </h3>
            <p className="text-xs text-slate-500 mt-1">Organized Private Family Tour</p>
          </div>

          {/* Trip Coordinator */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex justify-between items-center">
            <div>
              <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                Family Trip Lead
              </span>
              <h3 className="text-lg font-black text-blue-600 mt-1">
                {tripLead?.name || selectedTour?.organizerName || "Family Lead"}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {tripLead?.email || "Trip Captain"}
              </p>
            </div>

            <button
              onClick={() => setIsInvoiceOpen(true)}
              className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow transition flex items-center gap-1.5"
            >
              <FaFileInvoiceDollar /> Pass Details
            </button>
          </div>
        </div>

        {/* =================================================================== */}
        {/* MASTER SCHEDULE & FAMILY LEAD */}
        {/* =================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Daily Schedule (2 cols) */}
          <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <FaCalendarAlt className="text-blue-600" /> Master Family Itinerary
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Day-by-day timetable and stops planned by your Family Trip Lead.
                </p>
              </div>
            </div>

            {/* Timeline Milestones */}
            <div className="space-y-4">
              {itinerary && itinerary.length > 0 ? (
                itinerary.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="p-4 rounded-2xl border border-slate-100 bg-slate-50/50 flex items-start gap-4"
                  >
                    <div className="w-10 h-10 rounded-2xl bg-white border border-slate-200 text-slate-800 flex items-center justify-center text-base shadow-sm shrink-0 mt-0.5">
                      <FaMapMarkerAlt className="text-emerald-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-blue-100 text-blue-800 rounded">
                          Day {item.dayNumber || 1}
                        </span>
                        <h4 className="font-bold text-slate-800 text-sm">
                          {item.activityTitle || item.title || "Family Activity"}
                        </h4>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {item.location || item.notes || "Family Activity Location"}
                      </p>
                      <span className="text-[11px] text-blue-600 font-bold block mt-1">
                        🕒 Schedule: {item.activityTime || item.time || "Scheduled"}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl mx-auto">
                    <FaCalendarAlt />
                  </div>
                  <h4 className="font-bold text-slate-800 text-sm">Itinerary Being Planned</h4>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Your Family Trip Lead has not added activities for this trip yet. Once added and saved from the trip manager, your day-by-day timetable and stops will appear here in real time.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Tour Director & Joined Members (1 col) */}
          <div className="space-y-6">
            {/* Tour Leader Contact Card */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
              <h4 className="font-bold text-slate-800 text-base flex items-center gap-2">
                <FaUserTie className="text-blue-600" /> Family Trip Lead
              </h4>
              <div className="p-4 bg-blue-50/70 rounded-2xl border border-blue-100 space-y-2">
                <p className="font-black text-slate-900 text-sm">
                  {tripLead?.name || selectedTour?.organizerName || "Rohan Sharma"}
                </p>
                <p className="text-xs text-slate-600">
                  {tripLead?.email ? `Contact: ${tripLead.email}` : "Primary Trip Organizer • Family Captain"}
                </p>
                <p className="text-xs text-blue-700 font-bold flex items-center gap-1.5 mt-2">
                  <FaPhoneAlt className="text-xs" /> Emergency Helpline: +91 98765 43210
                </p>
              </div>

              {/* Family Members Count & Badges */}
              {members.length > 0 && (
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                    Joined Family Members ({members.length})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {members.map((m) => (
                      <span
                        key={m.id || m.email}
                        className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg flex items-center gap-1"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        {m.fullName || m.email?.split("@")[0]}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* =================================================================== */}
        {/* VEHICLE LOGISTICS & FAMILY TRAVEL GUIDELINES */}
        {/* =================================================================== */}
        {selectedTour?.id && (
          <div className="pt-2">
            <TripGuidelines
              tripId={selectedTour.id}
              isOrganizer={true}
              membersCount={members.length > 0 ? members.length : 1}
            />
          </div>
        )}
      </main>

      {/* Family Travel Pass & Stay Voucher Modal */}
      {isInvoiceOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl my-8 border border-slate-200">
            <div className="p-8 bg-slate-900 text-white flex justify-between items-start">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-500/20 px-3 py-1 rounded-full">
                  Official Family Travel Pass
                </span>
                <h3 className="text-2xl font-black mt-2">TravelSync Family Adventures</h3>
                <p className="text-xs text-slate-400 mt-0.5">Family &amp; Group Trip Summary • Pass ID: FAM-PASS-2026</p>
              </div>
              <div className="text-right">
                <span className="font-mono text-sm font-bold text-emerald-400 block">PASS-TS-2026-0881</span>
                <span className="text-xs text-slate-400 block mt-1">Issued: {new Date().toLocaleDateString()}</span>
              </div>
            </div>

            <div className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase block">Family Member Name</span>
                  <strong className="text-slate-900 text-base">{passengerName}</strong>
                  <p className="text-xs text-slate-500">{passengerEmail}</p>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-bold text-slate-400 uppercase block">Trip Destination</span>
                  <strong className="text-slate-900 text-base">{selectedTour?.destination || selectedTour?.title}</strong>
                  <p className="text-xs text-slate-500">Dates: {selectedTour?.startDate || "Upcoming"} - {selectedTour?.endDate || "TBD"}</p>
                </div>
              </div>

              <div className="border-t pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-slate-700 text-base font-bold">
                  <span>Total Family Trip Budget:</span>
                  <span className="text-emerald-600 font-black">₹{packagePrice.toLocaleString()}</span>
                </div>
                <p className="text-xs text-slate-400">
                  Shared family expense allocation organized by {tripLead?.name || selectedTour?.organizerName || "Family Lead"}.
                </p>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  onClick={() => setIsInvoiceOpen(false)}
                  className="px-5 py-2.5 rounded-xl border text-slate-600 font-bold text-sm hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-6 py-2.5 rounded-xl bg-slate-900 text-white font-black text-sm flex items-center gap-2 shadow-md"
                >
                  <FaPrint /> Print / Save PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TouristPortal;
