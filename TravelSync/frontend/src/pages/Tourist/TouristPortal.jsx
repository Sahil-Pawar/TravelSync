import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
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
import { getTrips } from "../../api/tripApi";
import expenseApi from "../../api/expenseApi";

function TouristPortal() {
  const navigate = useNavigate();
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
  const [payments, setPayments] = useState([]);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);

  // Load booked tours
  useEffect(() => {
    getTrips()
      .then((res) => {
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          setTours(res.data);
          setSelectedTour(res.data[0]);
        } else {
          // Default mock tour for tourist
          const mock = {
            id: 1,
            destination: "Manali & Solang Alpine Expedition",
            startDate: "2026-09-05",
            endDate: "2026-09-10",
            budget: 18500,
            inviteCode: "TOUR-8891",
            organizerName: "Rohit Verma (Senior Tour Director)",
          };
          setTours([mock]);
          setSelectedTour(mock);
        }
      })
      .catch(() => {
        const mock = {
          id: 1,
          destination: "Manali & Solang Alpine Expedition",
          startDate: "2026-09-05",
          endDate: "2026-09-10",
          budget: 18500,
          inviteCode: "TOUR-8891",
          organizerName: "Rohit Verma (Senior Tour Director)",
        };
        setTours([mock]);
        setSelectedTour(mock);
      });
  }, []);

  const packagePrice = selectedTour?.budget ? Number(selectedTour.budget) : 18500;
  const [totalPaid, setTotalPaid] = useState(10000);
  const balanceDue = Math.max(0, packagePrice - totalPaid);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userName");
    localStorage.removeItem("userRole");
    navigate("/login");
  };

  const handlePayRemaining = () => {
    setTotalPaid(packagePrice);
    setIsPayModalOpen(false);
    toast.success("Payment of ₹8,500 settled successfully via UPI! 🎫");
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
        {/* =================================================================== */}
        {/* TOURIST HERO CARD */}
        {/* =================================================================== */}
        <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-teal-950 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden border border-slate-800">
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-emerald-300 bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 rounded-full flex items-center gap-1.5 w-max">
                <FaCheckCircle className="text-emerald-400" /> Confirmed Passenger Booking
              </span>
              <h2 className="text-2xl sm:text-4xl font-black mt-3 tracking-tight">
                {selectedTour?.destination || "Manali & Solang Alpine Expedition"}
              </h2>
              <p className="text-slate-300 text-xs sm:text-sm mt-1 flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1">
                  <FaCalendarAlt className="text-emerald-400" /> Departure: {selectedTour?.startDate || "2026-09-05"}
                </span>
                <span>•</span>
                <span>Tour Code: <strong className="font-mono text-white">{selectedTour?.inviteCode || "TOUR-8891"}</strong></span>
                <span>•</span>
                <span>Seat #14 (Volvo AC Coach)</span>
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 text-right space-y-1">
              <span className="text-[11px] text-slate-300 uppercase block font-bold">Booking Status</span>
              <span className="text-lg font-black text-emerald-400 block">
                {balanceDue === 0 ? "PAID IN FULL ✓" : "PARTIAL DEPOSIT"}
              </span>
              <span className="text-xs text-slate-300">
                ₹{totalPaid.toLocaleString()} / ₹{packagePrice.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* =================================================================== */}
        {/* BILLING & INVOICE ROW */}
        {/* =================================================================== */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Total Package Fee */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
            <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">
              Total Package Rate
            </span>
            <h3 className="text-2xl font-black text-slate-800 mt-1">₹{packagePrice.toLocaleString()}</h3>
            <p className="text-xs text-slate-500 mt-1">All-Inclusive Commercial Tour Seat</p>
          </div>

          {/* Amount Paid */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
            <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">
              Amount You Paid
            </span>
            <h3 className="text-2xl font-black text-emerald-600 mt-1">₹{totalPaid.toLocaleString()}</h3>
            <p className="text-xs text-emerald-600 font-semibold mt-1">Verified Deposit</p>
          </div>

          {/* Remaining Balance */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex justify-between items-center">
            <div>
              <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                Remaining Balance Due
              </span>
              <h3 className={`text-2xl font-black mt-1 ${balanceDue > 0 ? "text-rose-600" : "text-emerald-600"}`}>
                ₹{balanceDue.toLocaleString()}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {balanceDue > 0 ? "Due before departure" : "Fully Settled"}
              </p>
            </div>

            {balanceDue > 0 ? (
              <button
                onClick={() => setIsPayModalOpen(true)}
                className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-600/20 transition flex items-center gap-1.5"
              >
                <FaQrcode /> Pay Dues
              </button>
            ) : (
              <span className="px-3 py-1.5 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-black">
                Cleared ✓
              </span>
            )}
          </div>
        </div>

        {/* =================================================================== */}
        {/* TOUR PACKAGE INCLUSIONS & MASTER SCHEDULE */}
        {/* =================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Daily Schedule (2 cols) */}
          <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <FaCalendarAlt className="text-blue-600" /> Master Guided Tour Itinerary
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Official day-by-day timetable provided by your Agency Tour Director.
                </p>
              </div>
            </div>

            {/* Timeline Milestones */}
            <div className="space-y-4">
              {[
                {
                  day: "Day 1",
                  title: "Delhi Departure & Volvo Coach Journey",
                  time: "08:00 PM (Majnu Ka Tilla, Delhi)",
                  desc: "Assemble at platform #3. AC Volvo Coach departure for overnight scenic mountain journey.",
                  icon: <FaCar className="text-blue-500" />,
                  tag: "Transport",
                },
                {
                  day: "Day 2",
                  title: "Manali Arrival & Resort Check-in + Welcome Buffet",
                  time: "09:30 AM",
                  desc: "Check-in at Pine Hill Luxury Resort. Welcome refreshments and dinner buffet included.",
                  icon: <FaHotel className="text-indigo-500" />,
                  tag: "Resort Stay",
                },
                {
                  day: "Day 3",
                  title: "Solang Valley Snow Adventure & River Rafting",
                  time: "08:30 AM - 04:00 PM",
                  desc: "Guided excursion to Solang Valley for skiing, paragliding, and Beas river rafting.",
                  icon: <FaTicketAlt className="text-emerald-500" />,
                  tag: "Adventure",
                },
                {
                  day: "Day 4",
                  title: "Old Manali Cafes, Hadimba Temple & Local Markets",
                  time: "10:00 AM",
                  desc: "Cultural sightseeing, wooden temple visit, and shopping for authentic handmade woolens.",
                  icon: <FaUtensils className="text-amber-500" />,
                  tag: "Culture & Food",
                },
                {
                  day: "Day 5",
                  title: "Return Coach Journey to Delhi",
                  time: "06:00 PM Departure",
                  desc: "Farewell group dinner and evening Volvo coach return to Delhi.",
                  icon: <FaCar className="text-blue-500" />,
                  tag: "Return",
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl border border-slate-100 bg-slate-50/50 flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-2xl bg-white border border-slate-200 text-slate-800 flex items-center justify-center text-base shadow-sm shrink-0 mt-0.5">
                    {item.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-blue-100 text-blue-800 rounded">
                        {item.day}
                      </span>
                      <h4 className="font-bold text-slate-800 text-sm">{item.title}</h4>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{item.desc}</p>
                    <span className="text-[11px] text-blue-600 font-bold block mt-1">
                      🕒 Time: {item.time}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tour Director & Inclusions (1 col) */}
          <div className="space-y-6">
            {/* Tour Leader Contact Card */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
              <h4 className="font-bold text-slate-800 text-base flex items-center gap-2">
                <FaUserTie className="text-blue-600" /> Your Tour Director
              </h4>
              <div className="p-4 bg-blue-50/70 rounded-2xl border border-blue-100 space-y-2">
                <p className="font-black text-slate-900 text-sm">Rohit Verma</p>
                <p className="text-xs text-slate-600">Senior Expedition Guide • TravelSync Certified</p>
                <p className="text-xs text-blue-700 font-bold flex items-center gap-1.5 mt-2">
                  <FaPhoneAlt className="text-xs" /> Emergency Helpline: +91 98765 43210
                </p>
              </div>
            </div>

            {/* Inclusions List */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
              <h4 className="font-bold text-slate-800 text-base">Package Inclusions</h4>
              <div className="space-y-2 text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <FaCheck className="text-emerald-500" />
                  <span>Delhi to Manali AC Volvo Coach (Round Trip)</span>
                </div>
                <div className="flex items-center gap-2">
                  <FaCheck className="text-emerald-500" />
                  <span>4-Star Resort Accommodation (4 Nights)</span>
                </div>
                <div className="flex items-center gap-2">
                  <FaCheck className="text-emerald-500" />
                  <span>Daily Morning Breakfast &amp; Dinner Buffet</span>
                </div>
                <div className="flex items-center gap-2">
                  <FaCheck className="text-emerald-500" />
                  <span>Solang Valley &amp; Rohtang Forest Permits</span>
                </div>
                <div className="flex items-center gap-2">
                  <FaCheck className="text-emerald-500" />
                  <span>Full-Time Expedition Tour Guide &amp; First Aid</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* UPI QR Pay Modal */}
      {isPayModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl p-6 text-center space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800">Pay Seat Balance</h3>
              <button onClick={() => setIsPayModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <FaTimes />
              </button>
            </div>

            <p className="text-xs text-gray-500">
              Scan via Google Pay, PhonePe, Paytm, or BHIM to clear your remaining balance.
            </p>

            <div className="py-2">
              <span className="text-xs font-bold text-gray-400 block uppercase">Balance Due</span>
              <span className="text-3xl font-black text-rose-600">₹{balanceDue.toLocaleString()}</span>
            </div>

            <div className="flex justify-center border-2 border-dashed border-blue-200 p-3 rounded-3xl mx-auto w-44 h-44 bg-white shadow-inner">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(
                  `upi://pay?pa=agency.travelsync@upi&pn=TravelSync%20Tours&am=${balanceDue}&cu=INR`
                )}`}
                alt="UPI QR Code"
                className="w-full h-full object-contain"
              />
            </div>
            <p className="text-xs text-slate-400 font-mono">UPI ID: agency.travelsync@upi</p>

            <div className="pt-2 flex gap-3">
              <button
                onClick={() => setIsPayModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl border text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                onClick={handlePayRemaining}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-md shadow-emerald-500/20"
              >
                I Have Paid ✓
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tax Invoice Modal */}
      {isInvoiceOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl my-8 border border-slate-200">
            <div className="p-8 bg-slate-900 text-white flex justify-between items-start">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-500/20 px-3 py-1 rounded-full">
                  Official Passenger Invoice &amp; Travel Pass
                </span>
                <h3 className="text-2xl font-black mt-2">TravelSync Tours &amp; Agency Ltd</h3>
                <p className="text-xs text-slate-400 mt-0.5">Govt Authorized Tour Operator • GSTIN: 07AAACT2026P1Z4</p>
              </div>
              <div className="text-right">
                <span className="font-mono text-sm font-bold text-emerald-400 block">INV-TS-2026-0881</span>
                <span className="text-xs text-slate-400 block mt-1">Date: {new Date().toLocaleDateString()}</span>
              </div>
            </div>

            <div className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase block">Passenger Name</span>
                  <strong className="text-slate-900 text-base">{passengerName}</strong>
                  <p className="text-xs text-slate-500">{passengerEmail}</p>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-bold text-slate-400 uppercase block">Tour Destination</span>
                  <strong className="text-slate-900 text-base">{selectedTour?.destination}</strong>
                  <p className="text-xs text-slate-500">Seat #14 • Volvo AC</p>
                </div>
              </div>

              <div className="border-t pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Total Tour Package Fee:</span>
                  <span className="font-bold">₹{packagePrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Amount Paid by You:</span>
                  <span>- ₹{totalPaid.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-base font-black text-slate-900 border-t pt-2">
                  <span>Remaining Balance Due:</span>
                  <span className={balanceDue > 0 ? "text-rose-600" : "text-emerald-600"}>
                    ₹{balanceDue.toLocaleString()}
                  </span>
                </div>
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
