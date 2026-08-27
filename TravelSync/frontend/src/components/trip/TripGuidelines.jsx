import { useState, useEffect } from "react";
import {
  FaCar,
  FaPhoneAlt,
  FaMapMarkerAlt,
  FaClock,
  FaIdCard,
  FaGasPump,
  FaRoad,
  FaExclamationTriangle,
  FaPlus,
  FaTrash,
  FaEdit,
  FaSave,
  FaCheckCircle,
  FaClipboardList,
  FaUserTie,
  FaShieldAlt,
} from "react-icons/fa";
import toast from "react-hot-toast";

const defaultGuidelines = [
  "Carry original Government Photo ID (Aadhaar / Passport) & Driving License.",
  "Report at the meetup/pickup point at least 15 minutes before departure time.",
  "Vehicle fuel and Fastag/toll charges will be split equally among all traveling members.",
  "Please maintain cleanliness inside the rented vehicle (no open food/smoking).",
  "Keep all physical and digital payment receipts for reimbursement in the Budget tab.",
];

export default function TripGuidelines({ tripId, isOrganizer = true, membersCount = 1 }) {
  const storageKey = `travelsync_guidelines_${tripId}`;

  const [isEditing, setIsEditing] = useState(false);

  const [logistics, setLogistics] = useState({
    vehicleType: "Rented Innova / SUV",
    vehicleNumber: "MH 12 AB 4589",
    driverName: "Ramesh Sharma",
    driverPhone: "+91 98765 43210",
    pickupLocation: "Central Railway Station - Gate 2",
    dropLocation: "Hotel Sunset Resort, Calangute",
    pickupTime: "06:30 AM",
    fuelPolicy: "Full Tank at Pickup • Refill & split equally on return",
    tollPolicy: "Fastag enabled • Settle in Budget tab",
    emergencyContact: "+91 91234 56789 (Local Police / Hotel Desk: 0832-227788)",
  });

  const [rules, setRules] = useState(defaultGuidelines);
  const [newRule, setNewRule] = useState("");

  // Load from LocalStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.logistics) setLogistics(parsed.logistics);
        if (parsed.rules) setRules(parsed.rules);
      }
    } catch (e) {
      console.warn("Could not load guidelines from storage:", e);
    }
  }, [tripId, storageKey]);

  // Save to LocalStorage
  const handleSave = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ logistics, rules }));
      setIsEditing(false);
      toast.success("Logistics & Guidelines updated successfully! ✅");
    } catch (e) {
      toast.error("Failed to save changes");
    }
  };

  const handleAddRule = (e) => {
    e.preventDefault();
    if (!newRule.trim()) return;
    const updated = [...rules, newRule.trim()];
    setRules(updated);
    setNewRule("");
    localStorage.setItem(storageKey, JSON.stringify({ logistics, rules: updated }));
    toast.success("New guideline added!");
  };

  const handleDeleteRule = (index) => {
    const updated = rules.filter((_, i) => i !== index);
    setRules(updated);
    localStorage.setItem(storageKey, JSON.stringify({ logistics, rules: updated }));
    toast.success("Guideline removed");
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Top Header Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-blue-50 text-blue-600 rounded-xl text-lg">
              <FaCar />
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-800">
              Vehicle Logistics &amp; Trip Guidelines
            </h2>
          </div>
          <p className="text-gray-500 text-xs sm:text-sm mt-1">
            Important transport arrangements, driver contacts, pickup schedule, and group travel rules.
          </p>
        </div>

        {isOrganizer && (
          <div>
            {isEditing ? (
              <button
                onClick={handleSave}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm transition shadow-md shadow-emerald-600/20"
              >
                <FaSave /> Save Changes
              </button>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm transition shadow-md shadow-blue-600/20"
              >
                <FaEdit /> Edit Logistics
              </button>
            )}
          </div>
        )}
      </div>

      {/* Grid: Vehicle Details (Left) + Important Instructions (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT: Vehicle & Transportation Logistics (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <FaCar className="text-blue-600" /> Vehicle &amp; Driver Details
            </h3>
            <span className="text-xs font-semibold px-3 py-1 bg-blue-50 text-blue-700 rounded-full">
              {logistics.vehicleType}
            </span>
          </div>

          {isEditing ? (
            /* Editing Mode */
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Vehicle Type / Model
                  </label>
                  <input
                    type="text"
                    list="vehicleTypesList"
                    value={logistics.vehicleType}
                    onChange={(e) => setLogistics({ ...logistics, vehicleType: e.target.value })}
                    placeholder="e.g. Innova Car Rental"
                    className="w-full border border-gray-200 rounded-xl p-3 bg-white outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <datalist id="vehicleTypesList">
                    <option value="Innova Car Rental" />
                    <option value="Rented Innova / SUV" />
                    <option value="Self-Drive Hatchback / Sedan" />
                    <option value="Tempo Traveler (12-Seater)" />
                    <option value="Hired Outstation Cab" />
                    <option value="Bikes / Scooters Rental" />
                    <option value="Flight / Airport Transfer" />
                    <option value="Train / Station Transfer" />
                  </datalist>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Vehicle Plate / Model
                  </label>
                  <input
                    type="text"
                    value={logistics.vehicleNumber}
                    onChange={(e) => setLogistics({ ...logistics, vehicleNumber: e.target.value })}
                    placeholder="e.g. MH 12 AB 4589"
                    className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Driver / Agency Name
                  </label>
                  <input
                    type="text"
                    value={logistics.driverName}
                    onChange={(e) => setLogistics({ ...logistics, driverName: e.target.value })}
                    placeholder="e.g. Ramesh Sharma"
                    className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Driver Phone Number
                  </label>
                  <input
                    type="text"
                    value={logistics.driverPhone}
                    onChange={(e) => setLogistics({ ...logistics, driverPhone: e.target.value })}
                    placeholder="e.g. +91 98765 43210"
                    className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Pickup Location
                  </label>
                  <input
                    type="text"
                    value={logistics.pickupLocation}
                    onChange={(e) => setLogistics({ ...logistics, pickupLocation: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Pickup Time
                  </label>
                  <input
                    type="text"
                    value={logistics.pickupTime}
                    onChange={(e) => setLogistics({ ...logistics, pickupTime: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                  Drop-off / Resort Destination
                </label>
                <input
                  type="text"
                  value={logistics.dropLocation}
                  onChange={(e) => setLogistics({ ...logistics, dropLocation: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Fuel &amp; Refill Policy
                  </label>
                  <input
                    type="text"
                    value={logistics.fuelPolicy}
                    onChange={(e) => setLogistics({ ...logistics, fuelPolicy: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Toll &amp; Fastag Policy
                  </label>
                  <input
                    type="text"
                    value={logistics.tollPolicy}
                    onChange={(e) => setLogistics({ ...logistics, tollPolicy: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          ) : (
            /* View Mode */
            <div className="space-y-4 text-sm">
              {/* Highlight Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="p-4 rounded-2xl bg-slate-50 border border-gray-100 flex items-start gap-3">
                  <div className="p-2.5 bg-blue-100 text-blue-600 rounded-xl text-base">
                    <FaIdCard />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase">Vehicle Plate &amp; Model</p>
                    <p className="font-bold text-slate-800 text-base mt-0.5">{logistics.vehicleNumber}</p>
                    <p className="text-xs text-blue-600 font-medium">{logistics.vehicleType}</p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-gray-100 flex items-start gap-3">
                  <div className="p-2.5 bg-emerald-100 text-emerald-600 rounded-xl text-base">
                    <FaUserTie />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase">Driver / Agency</p>
                    <p className="font-bold text-slate-800 text-base mt-0.5">{logistics.driverName}</p>
                    <a
                      href={`tel:${logistics.driverPhone.replace(/\s+/g, '')}`}
                      className="text-xs text-emerald-600 font-bold inline-flex items-center gap-1 hover:underline mt-0.5"
                    >
                      <FaPhoneAlt className="text-[10px]" /> {logistics.driverPhone}
                    </a>
                  </div>
                </div>
              </div>

              {/* Pickup & Drop Timelines */}
              <div className="p-5 rounded-2xl bg-indigo-50/50 border border-indigo-100/70 space-y-3">
                <div className="flex items-start gap-3">
                  <FaMapMarkerAlt className="text-indigo-600 mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-indigo-900 uppercase">Pickup Location &amp; Time</p>
                    <p className="font-semibold text-slate-800 text-sm mt-0.5">{logistics.pickupLocation}</p>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 bg-white px-2.5 py-0.5 rounded-lg border border-indigo-200 mt-1">
                      <FaClock className="text-[10px]" /> {logistics.pickupTime} (Be on time!)
                    </span>
                  </div>
                </div>

                <div className="border-t border-indigo-100/80 pt-2 flex items-start gap-3">
                  <FaMapMarkerAlt className="text-slate-400 mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase">Destination Drop-off</p>
                    <p className="font-semibold text-slate-800 text-sm">{logistics.dropLocation}</p>
                  </div>
                </div>
              </div>

              {/* Fuel & Fastag Policies */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-gray-100 flex items-start gap-2.5">
                  <FaGasPump className="text-amber-500 mt-0.5 text-sm flex-shrink-0" />
                  <div>
                    <p className="font-bold text-slate-700">Fuel &amp; Mileage</p>
                    <p className="text-gray-500 mt-0.5 leading-relaxed">{logistics.fuelPolicy}</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-gray-100 flex items-start gap-2.5">
                  <FaRoad className="text-cyan-500 mt-0.5 text-sm flex-shrink-0" />
                  <div>
                    <p className="font-bold text-slate-700">Tolls &amp; Parking</p>
                    <p className="text-gray-500 mt-0.5 leading-relaxed">{logistics.tollPolicy}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Travel Guidelines, Rules & Emergency Contacts (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Rules Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <FaClipboardList className="text-blue-600" /> Travel Instructions &amp; Rules
              </h3>
              <span className="text-xs font-semibold text-gray-500">
                {rules.length} Rules
              </span>
            </div>

            <div className="space-y-3">
              {rules.map((rule, idx) => (
                <div
                  key={idx}
                  className="flex items-start justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-gray-100 text-xs leading-relaxed text-slate-700 group"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="font-bold text-blue-600 mt-0.5">{idx + 1}.</span>
                    <span>{rule}</span>
                  </div>
                  {isOrganizer && (
                    <button
                      onClick={() => handleDeleteRule(idx)}
                      className="text-gray-300 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition flex-shrink-0"
                      title="Remove Rule"
                    >
                      <FaTrash className="text-xs" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Add Custom Rule Form */}
            {isOrganizer && (
              <form onSubmit={handleAddRule} className="flex gap-2 pt-2">
                <input
                  type="text"
                  placeholder="Add custom rule or instruction..."
                  value={newRule}
                  onChange={(e) => setNewRule(e.target.value)}
                  className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1"
                >
                  <FaPlus /> Add
                </button>
              </form>
            )}
          </div>

          {/* Emergency Contacts Card */}
          <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-3xl p-6 border border-red-100 text-xs space-y-2">
            <div className="flex items-center gap-2 text-red-700 font-bold text-sm">
              <FaShieldAlt className="text-base text-red-600" />
              <span>Emergency Contacts &amp; Help</span>
            </div>
            <p className="text-slate-600 leading-relaxed pt-1">
              {logistics.emergencyContact}
            </p>
            <p className="text-[11px] text-gray-400 font-medium">
              National Emergency Helpline: <strong className="text-red-600 font-bold">112</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
