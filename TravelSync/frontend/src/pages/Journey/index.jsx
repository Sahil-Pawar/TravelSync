import { useState, useEffect, useRef } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useTranslation } from "react-i18next";
import LiveTracker from "../../components/trip/LiveTracker";
import initialMockTrips from "../../data/tripData";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import toast from "react-hot-toast";
import { getTrips } from "../../api/tripApi";
import { getTripItinerary } from "../../api/itineraryApi";
import {
  FaLandmark,
  FaUtensils,
  FaCar,
  FaHotel,
  FaHiking,
  FaSpa,
  FaShoppingBag,
  FaMapMarkedAlt,
  FaPlaneDeparture,
  FaExclamationTriangle,
  FaDirections,
  FaUsers,
  FaTimes,
  FaCheck,
  FaCompass,
  FaWhatsapp,
  FaLocationArrow,
  FaCrosshairs,
  FaShieldAlt,
} from "react-icons/fa";

const CATEGORY_CONFIG = {
  Sightseeing: { icon: <FaLandmark className="text-amber-500" />, badgeClass: "bg-amber-50 text-amber-700 border-amber-200" },
  Food: { icon: <FaUtensils className="text-rose-500" />, badgeClass: "bg-rose-50 text-rose-700 border-rose-200" },
  Transport: { icon: <FaCar className="text-blue-500" />, badgeClass: "bg-blue-50 text-blue-700 border-blue-200" },
  Hotel: { icon: <FaHotel className="text-indigo-500" />, badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  Activity: { icon: <FaHiking className="text-emerald-500" />, badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  Relaxation: { icon: <FaSpa className="text-purple-500" />, badgeClass: "bg-purple-50 text-purple-700 border-purple-200" },
  Shopping: { icon: <FaShoppingBag className="text-pink-500" />, badgeClass: "bg-pink-50 text-pink-700 border-pink-200" },
};

const createCustomMarkerIcon = (item) => {
  if (item.completed) {
    return L.divIcon({
      className: "custom-visited-marker",
      html: `
        <div style="background: linear-gradient(135deg, #10b981, #047857); color: white; width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.6); font-weight: 900; font-size: 16px; cursor: pointer;">✓</div>
      `,
      iconSize: [38, 38], iconAnchor: [19, 19], popupAnchor: [0, -19],
    });
  }
  return L.divIcon({
    className: "custom-pending-marker",
    html: `
      <div style="background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: white; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.4); font-weight: 800; font-size: 12px; cursor: pointer;">D${item.dayNumber || 1}</div>
    `,
    iconSize: [36, 36], iconAnchor: [18, 18], popupAnchor: [0, -18],
  });
};

function MapUpdater({ activities, activeMembers }) {
  const map = useMap();
  const hasFittedRef = useRef(false);

  useEffect(() => {
    if (!map) return;
    try {
      const validPoints = [
        ...activities
          .filter(a => a.latitude && a.longitude && !isNaN(Number(a.latitude)) && !isNaN(Number(a.longitude)))
          .map(a => [Number(a.latitude), Number(a.longitude)]),
        ...activeMembers
          .filter(m => m.lat && m.lng && !isNaN(Number(m.lat)) && !isNaN(Number(m.lng)))
          .map(m => [Number(m.lat), Number(m.lng)]),
      ];

      if (validPoints.length > 0 && !hasFittedRef.current) {
        hasFittedRef.current = true;
        if (validPoints.length === 1) {
          map.setView(validPoints[0], 13);
        } else {
          const bounds = L.latLngBounds(validPoints);
          map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
        }
      }
    } catch (e) {
      console.warn("MapUpdater error:", e);
    }
  }, [activities.length, activeMembers.length, map]);
  return null;
}

function JourneyPage() {
  const { t } = useTranslation();
  const [trips, setTrips] = useState(initialMockTrips);
  const [selectedTripId, setSelectedTripId] = useState(initialMockTrips[0]?.id || "");
  const [isTracking, setIsTracking] = useState(true);
  const [activities, setActivities] = useState([]);
  const [activeMembers, setActiveMembers] = useState([]);
  
  // Live user location (current physical position)
  const [userLocation, setUserLocation] = useState(() => {
    try {
      const cached = localStorage.getItem("travelsync_user_gps_coords");
      return cached ? JSON.parse(cached) : null;
    } catch (e) {
      return null;
    }
  });

  useEffect(() => {
    if (navigator.geolocation) {
      const updateLocation = (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(coords);
        try {
          localStorage.setItem("travelsync_user_gps_coords", JSON.stringify(coords));
        } catch (e) {}
      };

      navigator.geolocation.getCurrentPosition(updateLocation, () => {}, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      });

      const watchId = navigator.geolocation.watchPosition(updateLocation, () => {}, {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 30000,
      });

      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, []);

  // SOS State
  const [isSosActive, setIsSosActive] = useState(false);
  const [showSosModal, setShowSosModal] = useState(false);

  // 1. Fetch real trips from database
  useEffect(() => {
    getTrips()
      .then((res) => {
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          setTrips(res.data);
          setSelectedTripId(res.data[0].id);
        }
      })
      .catch((err) => {
        console.warn("Failed to fetch real trips for journey, using default fallback:", err);
      });
  }, []);

  // 2. Fetch itinerary for the selected trip
  useEffect(() => {
    if (selectedTripId) {
      getTripItinerary(selectedTripId).then(res => {
        if (res.data && res.data.length > 0) {
          setActivities(res.data);
        } else {
          const local = localStorage.getItem(`trip_${selectedTripId}_activities`);
          setActivities(local ? JSON.parse(local) : []);
        }
      }).catch(err => {
        console.warn("Failed to fetch itinerary, using local/mock data", err);
        const local = localStorage.getItem(`trip_${selectedTripId}_activities`);
        setActivities(local ? JSON.parse(local) : []);
      });
    }
  }, [selectedTripId]);

  // We find the selected trip for display purposes
  const activeTrip = trips.find(t => String(t.id) === String(selectedTripId)) || trips[0];

  // Check if any real companion triggered an SOS
  const sosMember = activeMembers.find(m => m.isSos);

  const toggleSos = () => {
    const nextState = !isSosActive;
    setIsSosActive(nextState);
    setShowSosModal(false);
    if (nextState) {
      toast.error("🚨 EMERGENCY SOS BROADCASTING! Live beacon sent to all members.", { duration: 6000 });
    } else {
      toast.success("SOS deactivated. Glad you are safe! ✅");
    }
  };

  const handleShareSosWhatsApp = () => {
    if (!userLocation?.lat || !userLocation?.lng) {
      toast.error("Waiting for GPS coordinates... Please click 'Recalibrate GPS'.");
      return;
    }
    const tripName = activeTrip?.destination || activeTrip?.title || "Family Vacation";
    const mapsUrl = `https://maps.google.com/?q=${userLocation.lat},${userLocation.lng}`;
    
    let msg = `🚨 *EMERGENCY SOS: I am Separated / Lost!* 🚨\n\n`;
    msg += `📍 *Trip:* ${tripName}\n`;
    msg += `📌 *My Exact Live GPS Coordinates:* ${userLocation.lat.toFixed(6)}, ${userLocation.lng.toFixed(6)}\n\n`;
    msg += `🗺️ *Tap to Open My Live Google Maps Pin & Navigate:*\n${mapsUrl}\n\n`;
    msg += `⚠️ _Please reach this location or call me immediately!_`;

    navigator.clipboard?.writeText(msg);
    toast.success("SOS beacon copied to clipboard! Opening WhatsApp...");

    const encoded = encodeURIComponent(msg);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, "_blank");
  };

  // Clear any legacy mock SOS events on mount
  useEffect(() => {
    try {
      Object.keys(localStorage).forEach(key => {
        if (key.includes("_sos_event")) {
          const val = localStorage.getItem(key);
          if (val && val.includes("rahul.sharma")) {
            localStorage.removeItem(key);
          }
        }
      });
    } catch (e) {}
  }, []);

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6 pb-12 h-full flex flex-col">
        
        {/* Top Emergency SOS Alert Banner */}
        {isSosActive ? (
          <div className="bg-red-600 text-white p-4 sm:p-5 rounded-3xl shadow-xl shadow-red-600/30 flex flex-col sm:flex-row items-center justify-between gap-4 border-2 border-white/30 animate-pulse">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white text-red-600 flex items-center justify-center text-2xl font-black shadow">
                🚨
              </div>
              <div>
                <h3 className="font-black text-lg tracking-tight">
                  YOUR EMERGENCY SOS BEACON IS ACTIVE!
                </h3>
                <p className="text-red-100 text-xs font-semibold">
                  Your live GPS coordinates ({userLocation?.lat?.toFixed(4)}, {userLocation?.lng?.toFixed(4)}) are being broadcast to all group members.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={handleShareSosWhatsApp}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-2xl text-xs flex items-center gap-1.5 shadow transition"
              >
                <FaWhatsapp className="text-sm" /> Share on WhatsApp
              </button>
              <button
                onClick={() => setShowSosModal(true)}
                className="bg-white hover:bg-red-50 text-red-600 font-black px-5 py-2.5 rounded-2xl text-xs uppercase tracking-wider shadow-md transition"
              >
                Cancel / I'm Safe Now
              </button>
            </div>
          </div>
        ) : sosMember ? (
          <div className="bg-red-600 text-white p-4 sm:p-5 rounded-3xl shadow-xl shadow-red-600/30 flex flex-col sm:flex-row items-center justify-between gap-4 animate-bounce">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white text-red-600 flex items-center justify-center text-2xl font-black shadow">
                🚨
              </div>
              <div>
                <h3 className="font-extrabold text-lg tracking-tight">
                  EMERGENCY: {sosMember.name} is Separated / Lost!
                </h3>
                <p className="text-red-100 text-xs font-semibold">
                  Broadcasting live SOS beacon coordinates right now.
                </p>
              </div>
            </div>

            <a
              href={`https://www.google.com/maps/dir/?api=1${
                userLocation?.lat && userLocation?.lng ? `&origin=${userLocation.lat},${userLocation.lng}` : ""
              }&destination=${sosMember.lat},${sosMember.lng}&travelmode=driving`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white text-red-600 hover:bg-red-50 font-extrabold px-6 py-3 rounded-2xl text-sm shadow-md transition flex items-center gap-2"
            >
              <FaDirections /> Navigate to {sosMember.name} (Maps)
            </a>
          </div>
        ) : null}

        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight flex items-center gap-3">
              <FaMapMarkedAlt className="text-blue-600" /> {t('journey.title', 'Live Journey & Directions')}
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {t('journey.subtitle', 'Track live companion coordinates, find separated members, and navigate with turn-by-turn directions.')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            {/* Trip Selector */}
            <select
              value={selectedTripId}
              onChange={(e) => setSelectedTripId(e.target.value)}
              className="bg-white border border-gray-200 text-slate-700 text-sm rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 font-semibold shadow-sm min-w-[200px]"
            >
              {trips.map(trip => (
                <option key={trip.id} value={trip.id}>
                  {trip.title || trip.destination || `Trip #${trip.id}`} {trip.location ? `(${trip.location})` : ""}
                </option>
              ))}
            </select>
            
            {/* Tracking Toggle */}
            <button
              onClick={() => setIsTracking(!isTracking)}
              className={`px-4 py-2.5 rounded-xl font-bold text-sm shadow-md transition flex items-center justify-center gap-2 ${
                isTracking 
                  ? "bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200"
                  : "bg-emerald-500 text-white hover:bg-emerald-600 shadow-emerald-500/20"
              }`}
            >
              <FaPlaneDeparture className={isTracking ? "animate-pulse text-blue-600" : ""} />
              {isTracking ? "Live Sharing Active" : "Start Tracking"}
            </button>

            {/* Recalibrate GPS Button */}
            <button
              onClick={() => {
                if (navigator.geolocation) {
                  navigator.geolocation.getCurrentPosition(
                    (pos) => {
                      const userPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                      localStorage.setItem("travelsync_user_gps_coords", JSON.stringify(userPos));
                      toast.success(`GPS Location Updated: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)} 📍`);
                      window.location.reload();
                    },
                    (err) => {
                      toast.error("Could not retrieve GPS coordinates. Please ensure location permissions are enabled.");
                    },
                    { enableHighAccuracy: true, timeout: 8000 }
                  );
                } else {
                  toast.error("Geolocation not supported on this device.");
                }
              }}
              className="px-3.5 py-2.5 rounded-xl font-bold text-xs bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition shadow-sm flex items-center gap-1.5"
              title="Click to force update your device's exact GPS coordinates"
            >
              <span>📍</span> Recalibrate GPS
            </button>

            {/* SOS Emergency Button */}
            <button
              onClick={() => setShowSosModal(true)}
              className={`px-4 py-2.5 rounded-xl font-bold text-sm shadow-md transition flex items-center justify-center gap-2 ${
                isSosActive
                  ? "bg-red-600 text-white animate-pulse shadow-red-600/30"
                  : "bg-red-50 text-red-600 border border-red-200 hover:bg-red-100"
              }`}
            >
              <FaExclamationTriangle />
              {isSosActive ? "SOS Beacon Active!" : "I'm Lost / SOS"}
            </button>
          </div>
        </div>

        {/* Map View */}
        <div className="w-full h-[650px] min-h-[600px] bg-white rounded-3xl border border-gray-100 shadow-lg overflow-hidden relative">
          {/* Subtle overlay info about active trip & Companions */}
          <div className="absolute top-4 left-4 z-[1000] bg-white/90 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-lg border border-gray-100 pointer-events-none flex items-center gap-4">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Active Trip</p>
              <p className="text-sm font-extrabold text-slate-800">{activeTrip?.title}</p>
            </div>
            <div className="h-6 w-px bg-gray-200" />
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Live Online</p>
              <p className="text-sm font-extrabold text-emerald-600 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                {activeMembers.length} Companions
              </p>
            </div>
          </div>

          <MapContainer
            center={[20.5937, 78.9629]}
            zoom={5}
            scrollWheelZoom={true}
            style={{ height: "650px", width: "100%", zIndex: 0 }}
            className="w-full h-full"
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
            />
            <MapUpdater activities={activities} activeMembers={activeMembers} />
            <LiveTracker
              tripId={selectedTripId}
              isTracking={isTracking}
              isSosActive={isSosActive}
              onMembersChange={setActiveMembers}
            />

            {/* Destination Pins with 1-click Google Maps Navigation */}
            {activities
              .filter((item) => item.latitude && item.longitude)
              .map((item) => {
                const config = CATEGORY_CONFIG[item.category] || CATEGORY_CONFIG.Activity;
                return (
                  <Marker
                    key={item.id}
                    position={[item.latitude, item.longitude]}
                    icon={createCustomMarkerIcon(item)}
                  >
                    <Popup>
                      <div className="text-center font-sans p-1 min-w-[190px]">
                        {item.completed ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-100 text-emerald-800 mb-2 border border-emerald-300">
                            ✅ Visited
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-blue-100 text-blue-800 mb-2 border border-blue-200">
                            📍 Planned Destination
                          </span>
                        )}
                        <h4 className={`font-bold text-sm mb-1 ${item.completed ? "line-through text-gray-500" : "text-slate-800"}`}>
                          {item.title}
                        </h4>
                        <p className="text-xs text-gray-500">{item.time || `Day ${item.dayNumber}`}</p>
                        {item.location && <p className="text-[11px] text-gray-400 mt-0.5">📍 {item.location}</p>}

                        <div className="mt-2 pt-2 border-t border-gray-100 flex flex-col gap-2">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border mx-auto ${config.badgeClass}`}>
                            {item.category}
                          </span>

                          <a
                            href={`https://www.google.com/maps/dir/?api=1${
                              userLocation?.lat && userLocation?.lng ? `&origin=${userLocation.lat},${userLocation.lng}` : ""
                            }&destination=${item.latitude},${item.longitude}&travelmode=driving`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-900 text-white font-bold py-1.5 px-3 rounded-xl text-xs shadow transition"
                          >
                            <FaCompass className="text-cyan-400" /> Directions to Spot
                          </a>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
          </MapContainer>
        </div>
        
      </div>

      {/* SOS Emergency Confirmation Modal */}
      {showSosModal && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-red-100 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-3xl mx-auto shadow-inner">
              <FaExclamationTriangle />
            </div>

            <div>
              <h3 className="text-2xl font-black text-slate-800">
                {isSosActive ? "Deactivate SOS Beacon?" : "Activate Emergency SOS?"}
              </h3>
              <p className="text-gray-500 text-sm mt-2">
                {isSosActive
                  ? "Turning off the beacon will inform group members that you are safe and back with the group."
                  : "This will flash a bright red emergency alert on the screens of all your trip members with turn-by-turn navigation directly to your GPS coordinates."}
              </p>
            </div>

            <div className="space-y-2.5 pt-2">
              <div className="flex gap-3">
                <button
                  onClick={() => setShowSosModal(false)}
                  className="flex-1 px-4 py-3 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm transition"
                >
                  Cancel
                </button>
                <button
                  onClick={toggleSos}
                  className={`flex-1 px-4 py-3 rounded-2xl font-extrabold text-sm text-white shadow-lg transition ${
                    isSosActive
                      ? "bg-slate-800 hover:bg-slate-900 shadow-slate-800/20"
                      : "bg-red-600 hover:bg-red-700 shadow-red-600/30"
                  }`}
                >
                  {isSosActive ? "Turn Off SOS" : "🚨 Broadcast SOS Beacon"}
                </button>
              </div>

              {!isSosActive && (
                <button
                  type="button"
                  onClick={() => {
                    toggleSos();
                    handleShareSosWhatsApp();
                  }}
                  className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition"
                >
                  <FaWhatsapp className="text-base" /> Broadcast Beacon &amp; Open WhatsApp
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default JourneyPage;
