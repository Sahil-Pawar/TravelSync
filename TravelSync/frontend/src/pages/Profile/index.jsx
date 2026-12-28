import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { getTrips } from "../../api/tripApi";
import initialMockTrips from "../../data/tripData";
import toast from "react-hot-toast";
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaSuitcase,
  FaSave,
  FaCamera,
  FaQrcode,
  FaShieldAlt,
  FaHeartbeat,
  FaCalendarAlt,
  FaUsers,
  FaArrowRight,
  FaCheckCircle,
  FaExclamationCircle,
  FaHome,
  FaCompass,
} from "react-icons/fa";

const PRESET_AVATARS = ["🎒", "🏖️", "🏔️", "🧭", "🚗", "✈️", "🌴", "⛺"];

function ProfilePage() {
  const [avatar, setAvatar] = useState("🎒");
  const [trips, setTrips] = useState([]);
  const [loadingTrips, setLoadingTrips] = useState(true);

  const storedEmail = localStorage.getItem("userEmail") || "traveler@travelsync.com";
  const storedName = localStorage.getItem("userName") || storedEmail.split("@")[0];

  const [profile, setProfile] = useState({
    fullName: storedName,
    email: storedEmail,
    phone: "+91 98765 43210",
    homeAddress: "Flat 402, Sunshine Heights, Baner Road",
    homeCity: "Pune, Maharashtra",
    upiId: "sahil@okhdfcbank",
    emergencyContact: "+91 98111 22233 (Dad)",
    bloodGroup: "O+",
    travelStyle: "Family Adventure & Cultural Explorer",
    bio: "Passionate traveler exploring wonderful destinations and creating memories with family and friends.",
  });

  // Load User Profile from localStorage
  useEffect(() => {
    try {
      const storedProfile = localStorage.getItem("travelsync_user_profile");
      if (storedProfile) {
        const parsed = JSON.parse(storedProfile);
        setProfile((prev) => ({
          ...prev,
          ...parsed,
          fullName: localStorage.getItem("userName") || parsed.fullName || prev.fullName,
          email: localStorage.getItem("userEmail") || parsed.email || prev.email,
        }));
        if (parsed.avatar) setAvatar(parsed.avatar);
      } else {
        const email = localStorage.getItem("userEmail");
        const name = localStorage.getItem("userName");
        if (email || name) {
          setProfile((prev) => ({
            ...prev,
            fullName: name || (email ? email.split("@")[0] : prev.fullName),
            email: email || prev.email,
          }));
        }
      }
    } catch (e) {
      console.warn("Could not load stored profile:", e);
    }
  }, []);

  // Fetch real trips to calculate live statistics
  useEffect(() => {
    const fetchUserTrips = async () => {
      try {
        setLoadingTrips(true);
        const res = await getTrips();
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          setTrips(res.data);
        } else {
          setTrips(initialMockTrips);
        }
      } catch (err) {
        console.warn("Backend getTrips failed, using initial trips:", err);
        setTrips(initialMockTrips);
      } finally {
        setLoadingTrips(false);
      }
    };
    fetchUserTrips();
  }, []);

  const totalTrips = trips.length;
  const uniqueCities = new Set(
    trips
      .map((t) => (t.destination || t.location || t.title || "").split(",")[0].trim())
      .filter(Boolean)
  ).size;
  const totalCompanions = trips.reduce(
    (acc, t) => acc + (t.membersCount || t.members || 1),
    0
  );

  // Profile completion meter calculation
  const profileFields = [
    { key: "fullName", label: "Full Name", weight: 15, tip: "Used for trip rosters" },
    { key: "email", label: "Email Address", weight: 15, tip: "For trip notifications" },
    { key: "phone", label: "Mobile Number", weight: 15, tip: "For WhatsApp & SMS updates" },
    { key: "homeAddress", label: "Home Address", weight: 15, tip: "For trip pickup & departure coordination" },
    { key: "homeCity", label: "Home City", weight: 10, tip: "Your home base" },
    { key: "upiId", label: "UPI ID", weight: 15, tip: "Generates QR codes on Budget Splitwise board" },
    { key: "emergencyContact", label: "Emergency Contact", weight: 15, tip: "Shared with companions if SOS beacon is pressed" },
  ];

  const completedFields = profileFields.filter((f) => Boolean(profile[f.key]?.trim()));
  const missingFields = profileFields.filter((f) => !Boolean(profile[f.key]?.trim()));
  const completionPercentage = Math.round(
    profileFields.reduce((acc, f) => acc + (profile[f.key]?.trim() ? f.weight : 0), 0)
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    const updatedProfile = { ...profile, avatar };
    try {
      localStorage.setItem("travelsync_user_profile", JSON.stringify(updatedProfile));
      localStorage.setItem("userName", profile.fullName);
      localStorage.setItem("userEmail", profile.email);
      if (profile.upiId) {
        localStorage.setItem("userUPI", profile.upiId);
      }
      toast.success("Profile updated successfully! ✅");
    } catch (err) {
      toast.error("Failed to save profile changes.");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-5xl mx-auto pb-12 animate-in fade-in duration-300">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
            User Profile
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Manage your personal travel identity, address, safety emergency details, and payment settlement ID.
          </p>
        </div>

        {/* Profile Card Banner */}
        <div className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-sm">
          <div className="h-44 ts-hero-gradient relative">
            <div className="absolute -right-10 -bottom-10 w-64 h-64 rounded-full bg-[#FF8A65]/18 blur-3xl pointer-events-none" />
          </div>
          <div className="px-6 sm:px-8 pb-8">
            <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between -mt-16 gap-6 relative z-10">
              <div className="flex flex-col sm:flex-row items-center gap-5">
                <div className="relative w-32 h-32 rounded-3xl bg-white p-1.5 shadow-xl">
                  <div className="w-full h-full rounded-2xl bg-gradient-to-br from-[#176B87] to-[#64B5D0] flex items-center justify-center text-white text-5xl shadow-inner select-none">
                    {avatar}
                  </div>
                </div>

                <div className="text-center sm:text-left">
                  <h2 className="text-2xl font-bold text-slate-800">
                    {profile.fullName}
                  </h2>
                  <p className="text-sm text-gray-500">{profile.email}</p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-2">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                      🏆 Trip Member
                    </span>
                    {profile.bloodGroup && (
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-50 text-red-600 border border-red-100 flex items-center gap-1">
                        <FaHeartbeat className="text-[10px]" /> Blood Group: {profile.bloodGroup}
                      </span>
                    )}
                    {profile.homeCity && (
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 flex items-center gap-1">
                        <FaMapMarkerAlt className="text-[10px]" /> {profile.homeCity}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Choose Avatar */}
              <div className="bg-slate-50 p-2.5 rounded-2xl border border-slate-100 text-center sm:text-right">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1.5">
                  Change Travel Icon
                </span>
                <div className="flex gap-1.5 justify-center sm:justify-end">
                  {PRESET_AVATARS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setAvatar(emoji)}
                      className={`w-8 h-8 rounded-xl flex items-center justify-center text-base border transition transform hover:scale-110 ${
                        avatar === emoji
                          ? "bg-blue-50 border-blue-500 scale-110 shadow-sm ring-2 ring-blue-400/30"
                          : "bg-white border-gray-200 hover:bg-slate-100"
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Completion Progress Bar Card */}
        <div className="bg-[#172B3A] text-white rounded-3xl p-6 sm:p-8 shadow-lg space-y-5 relative overflow-hidden">
          <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-[#64B5D0]/15 blur-3xl pointer-events-none" />
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest bg-blue-500/30 text-blue-300 border border-blue-400/30 px-3 py-1 rounded-full">
                Profile Readiness
              </span>
              <h3 className="text-xl font-bold text-white mt-1.5 flex items-center gap-2">
                <FaCompass className="text-blue-400" /> Complete Your Profile ({completionPercentage}%)
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Adding your home address, emergency contacts, and UPI ID prepares you for seamless trip coordination.
              </p>
            </div>

            <div className="text-right">
              <span className="text-3xl font-black text-emerald-400">{completionPercentage}%</span>
              <p className="text-[11px] text-slate-400 font-semibold">{completedFields.length} of {profileFields.length} Completed</p>
            </div>
          </div>

          {/* Visual Progress Bar */}
          <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden p-0.5 shadow-inner">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                completionPercentage === 100
                  ? "bg-gradient-to-r from-emerald-400 to-teal-400 shadow-lg shadow-emerald-500/50"
                  : completionPercentage >= 60
                  ? "bg-gradient-to-r from-blue-400 to-emerald-400"
                  : "bg-gradient-to-r from-amber-400 to-rose-400"
              }`}
              style={{ width: `${completionPercentage}%` }}
            ></div>
          </div>

          {/* Missing / Completed Checklist Chips */}
          <div className="flex flex-wrap gap-2 pt-2">
            {profileFields.map((field) => {
              const isFilled = Boolean(profile[field.key]?.trim());
              return (
                <div
                  key={field.key}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                    isFilled
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                      : "bg-amber-500/20 text-amber-200 border border-amber-500/30 animate-pulse"
                  }`}
                  title={field.tip}
                >
                  {isFilled ? <FaCheckCircle className="text-emerald-400 text-xs" /> : <FaExclamationCircle className="text-amber-400 text-xs" />}
                  <span>{field.label}</span>
                  {!isFilled && <span className="text-[10px] font-bold text-amber-300">(+ Add)</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Edit Details Form */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-100 shadow-sm">
          <div className="mb-6 pb-4 border-b border-gray-100">
            <h2 className="text-xl font-bold text-slate-800">
              Personal &amp; Travel Information
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Update your contact info, residential address for trip pickups, and safety details.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Row 1: Name & Email */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <FaUser className="absolute left-4 top-3.5 text-gray-400 text-sm" />
                  <input
                    type="text"
                    required
                    value={profile.fullName}
                    onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                    className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <FaEnvelope className="absolute left-4 top-3.5 text-gray-400 text-sm" />
                  <input
                    type="email"
                    required
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Row 2: Phone & Home City */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">
                  Mobile / WhatsApp Number
                </label>
                <div className="relative">
                  <FaPhone className="absolute left-4 top-3.5 text-gray-400 text-sm" />
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">
                  Home City &amp; State
                </label>
                <div className="relative">
                  <FaMapMarkerAlt className="absolute left-4 top-3.5 text-gray-400 text-sm" />
                  <input
                    type="text"
                    placeholder="e.g. Pune, Maharashtra"
                    value={profile.homeCity}
                    onChange={(e) => setProfile({ ...profile, homeCity: e.target.value })}
                    className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Row 3: Full Residential Address for Trip Pickup */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">
                Full Residential Address (For Trip Pickup &amp; Coordination)
              </label>
              <div className="relative">
                <FaHome className="absolute left-4 top-3.5 text-gray-400 text-sm" />
                <input
                  type="text"
                  placeholder="e.g. Flat 402, Sunshine Heights, Baner Road, Pune 411045"
                  value={profile.homeAddress || ""}
                  onChange={(e) => setProfile({ ...profile, homeAddress: e.target.value })}
                  className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <p className="text-[11px] text-gray-400 mt-1">
                Used to determine group departure points and carpooling routes.
              </p>
            </div>

            {/* Row 4: Travel Safety & Reimbursement Settings */}
            <div className="p-5 rounded-2xl bg-indigo-50/50 border border-indigo-100/80 space-y-4">
              <div className="flex items-center gap-2 text-indigo-900 font-bold text-sm">
                <FaShieldAlt className="text-indigo-600" />
                <span>Travel Safety &amp; Reimbursement Settings</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-indigo-900 uppercase mb-1">
                    UPI ID (Splitwise Settlements)
                  </label>
                  <div className="relative">
                    <FaQrcode className="absolute left-3.5 top-3 text-indigo-400 text-sm" />
                    <input
                      type="text"
                      placeholder="e.g. sahil@okhdfcbank"
                      value={profile.upiId}
                      onChange={(e) => setProfile({ ...profile, upiId: e.target.value })}
                      className="w-full pl-10 pr-3 py-2.5 bg-white border border-indigo-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                  <p className="text-[10px] text-indigo-500 mt-1">For 1-click UPI QR generation</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-indigo-900 uppercase mb-1">
                    Emergency Contact (for SOS)
                  </label>
                  <div className="relative">
                    <FaPhone className="absolute left-3.5 top-3 text-indigo-400 text-sm" />
                    <input
                      type="text"
                      placeholder="e.g. +91 91234 56789 (Family)"
                      value={profile.emergencyContact}
                      onChange={(e) => setProfile({ ...profile, emergencyContact: e.target.value })}
                      className="w-full pl-10 pr-3 py-2.5 bg-white border border-indigo-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                  <p className="text-[10px] text-indigo-500 mt-1">Alerted if you press "I'm Lost / SOS"</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-indigo-900 uppercase mb-1">
                    Blood Group
                  </label>
                  <select
                    value={profile.bloodGroup}
                    onChange={(e) => setProfile({ ...profile, bloodGroup: e.target.value })}
                    className="w-full px-3 py-2.5 bg-white border border-indigo-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="O+">O+ (Positive)</option>
                    <option value="A+">A+ (Positive)</option>
                    <option value="B+">B+ (Positive)</option>
                    <option value="AB+">AB+ (Positive)</option>
                    <option value="O-">O- (Negative)</option>
                    <option value="A-">A- (Negative)</option>
                    <option value="B-">B- (Negative)</option>
                    <option value="AB-">AB- (Negative)</option>
                  </select>
                  <p className="text-[10px] text-indigo-500 mt-1">Emergency medical info</p>
                </div>
              </div>
            </div>

            {/* Row 5: Travel Style & Bio */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">
                  Travel Persona &amp; Style
                </label>
                <input
                  type="text"
                  placeholder="e.g. Backpacker, Heritage Explorer, Foodie"
                  value={profile.travelStyle}
                  onChange={(e) => setProfile({ ...profile, travelStyle: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">
                  Short Traveler Bio
                </label>
                <textarea
                  rows="3"
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  className="w-full p-4 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                />
              </div>
            </div>

            {/* Save Action Button */}
            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-md shadow-blue-500/20 transition transform hover:-translate-y-0.5"
              >
                <FaSave /> Save Profile Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default ProfilePage;
