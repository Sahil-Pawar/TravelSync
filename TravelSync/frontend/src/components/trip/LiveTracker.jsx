import React, { useEffect, useState, useRef } from "react";
import { Marker, Popup, useMap, Circle } from "react-leaflet";
import L from "leaflet";
import { FaUserCircle, FaDirections, FaExclamationTriangle, FaLocationArrow, FaBullhorn } from "react-icons/fa";
import { useNotifications } from "../../context/NotificationContext";

// Play an emergency alert sound chime via Web Audio API
const playEmergencyChime = () => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime); // High pitch A5
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.35);
      gain.gain.setValueAtTime(0.6, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    }
  } catch (e) {}
};

// Haversine formula to compute distance between two coordinates
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371e3; // metres
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  const d = R * c; // in meters
  if (d < 1000) {
    return `${Math.round(d)} m away`;
  }
  return `${(d / 1000).toFixed(1)} km away`;
};

// Custom pulsing icon (Blue for normal, Purple for You, Glowing Red Radar for SOS)
const createPulsingIcon = (name, isSos = false, isYou = false) => {
  if (isSos) {
    return L.divIcon({
      className: "custom-sos-marker-icon",
      html: `
        <div style="position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer;">
          <div style="position: absolute; width: 56px; height: 56px; background-color: #ef4444; border-radius: 50%; opacity: 0.6; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
          <div style="position: absolute; width: 44px; height: 44px; background-color: #dc2626; border-radius: 50%; opacity: 0.8; animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;"></div>
          
          <div style="position: relative; z-index: 10; width: 42px; height: 42px; background: linear-gradient(135deg, #ef4444, #991b1b); border: 3px solid #ffffff; box-shadow: 0 10px 25px rgba(220, 38, 38, 0.6); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 18px; font-weight: 900;">
            🚨
          </div>

          <div style="margin-top: 4px; background-color: #991b1b; color: #ffffff; font-weight: 900; font-size: 10px; padding: 2px 8px; border-radius: 9999px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.2); border: 1.5px solid #ffffff; text-transform: uppercase; letter-spacing: 0.05em; white-space: nowrap; display: flex; align-items: center; gap: 4px;">
            <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background-color: #ffffff; animation: ping 1s infinite;"></span>
            ${name} (LOST / SOS)
          </div>
        </div>
      `,
      iconSize: [60, 60],
      iconAnchor: [30, 30],
      popupAnchor: [0, -30],
    });
  }

  const bgColor = isYou ? "linear-gradient(135deg, #8b5cf6, #6d28d9)" : "linear-gradient(135deg, #3b82f6, #1d4ed8)";

  return L.divIcon({
    className: "custom-marker-icon",
    html: `
      <div style="position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer;">
        <div style="position: absolute; width: 34px; height: 34px; background-color: ${isYou ? "#a78bfa" : "#60a5fa"}; border-radius: 50%; opacity: 0.5; animation: ping 2s infinite;"></div>
        <div style="position: relative; z-index: 10; width: 34px; height: 34px; background: ${bgColor}; border: 2px solid #ffffff; box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: 900; font-size: 12px;">
          ${isYou ? "You" : name.charAt(0).toUpperCase()}
        </div>
        <div style="margin-top: 2px; background-color: rgba(15, 23, 42, 0.85); color: #ffffff; font-weight: 700; font-size: 9px; padding: 1px 6px; border-radius: 6px; box-shadow: 0 2px 4px rgba(0,0,0,0.2); white-space: nowrap;">
          ${name}
        </div>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20],
  });
};

const CITY_COORDINATES = {
  pune: { lat: 18.5204, lng: 73.8567 },
  mumbai: { lat: 19.0760, lng: 72.8777 },
  delhi: { lat: 28.6139, lng: 77.2090 },
  bangalore: { lat: 12.9716, lng: 77.5946 },
  bengaluru: { lat: 12.9716, lng: 77.5946 },
  hyderabad: { lat: 17.3850, lng: 78.4867 },
  chennai: { lat: 13.0827, lng: 80.2707 },
  kolkata: { lat: 22.5726, lng: 88.3639 },
  jaipur: { lat: 26.9124, lng: 75.7873 },
  ahmedabad: { lat: 23.0225, lng: 72.5714 },
  manali: { lat: 32.2396, lng: 77.1887 },
  goa: { lat: 15.2993, lng: 74.1240 },
  shimla: { lat: 31.1048, lng: 77.1734 },
  kerala: { lat: 9.9312, lng: 76.2673 },
  ladakh: { lat: 34.1526, lng: 77.5771 },
  mahabaleshwar: { lat: 17.9237, lng: 73.6586 },
  lonavala: { lat: 18.7557, lng: 73.4091 },
  udaipur: { lat: 24.5854, lng: 73.7125 },
  ooty: { lat: 11.4102, lng: 76.6950 },
  rishikesh: { lat: 30.0869, lng: 78.2676 },
};

export default function LiveTracker({ tripId, isTracking, isSosActive, onMembersChange }) {
  const map = useMap();
  const { addNotification } = useNotifications();
  const watchIdRef = useRef(null);
  const broadcastChannelRef = useRef(null);
  const globalChannelRef = useRef(null);
  const notifiedSosRef = useRef(new Set());

  // Unique tab client ID so multiple tabs/windows on the same laptop can test multi-member tracking
  const clientIdRef = useRef(
    sessionStorage.getItem("travelsync_tab_client_id") ||
    `tab_${Math.random().toString(36).substring(2, 9)}`
  );
  useEffect(() => {
    sessionStorage.setItem("travelsync_tab_client_id", clientIdRef.current);
  }, []);

  const resolveUserBasePosition = () => {
    try {
      const cached = localStorage.getItem("travelsync_user_gps_coords");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed?.lat && parsed?.lng) return parsed;
      }

      const activitiesStr = localStorage.getItem(`trip_${tripId}_activities`);
      if (activitiesStr) {
        const acts = JSON.parse(activitiesStr);
        if (Array.isArray(acts) && acts.length > 0 && acts[0].latitude && acts[0].longitude) {
          return { lat: Number(acts[0].latitude), lng: Number(acts[0].longitude) };
        }
      }

      const profileStr = localStorage.getItem("travelsync_user_profile");
      if (profileStr) {
        const profile = JSON.parse(profileStr);
        const cityKey = (profile.homeCity || "").toLowerCase().split(",")[0].trim();
        if (CITY_COORDINATES[cityKey]) return CITY_COORDINATES[cityKey];
      }
    } catch (e) {}

    return { lat: 18.5204, lng: 73.8567 };
  };

  // Current user's own live position (initialized with fallback)
  const [myPosition, setMyPosition] = useState(() => resolveUserBasePosition());

  // Dictionary of other members' live locations { email/clientId: { lat, lng, name, isSos, timestamp } }
  const [memberLocations, setMemberLocations] = useState({});

  const myEmail = localStorage.getItem("userEmail") || `user_${Math.floor(Math.random() * 1000)}@travelsync.com`;
  const myName = localStorage.getItem("userName") || myEmail.split("@")[0];

  useEffect(() => {
    if (onMembersChange) {
      onMembersChange(Object.values(memberLocations));
    }
  }, [memberLocations, onMembersChange]);

  // Helper to broadcast current user's state to all other windows/tabs
  const broadcastMyLocation = (lat, lng, sosState) => {
    if (!lat || !lng) return;
    const payload = {
      clientId: clientIdRef.current,
      userEmail: myEmail,
      userName: myName,
      latitude: lat,
      longitude: lng,
      isSos: Boolean(sosState),
      tripId: String(tripId || "global"),
      timestamp: Date.now(),
    };

    // 1. BroadcastChannel
    try {
      if (broadcastChannelRef.current) broadcastChannelRef.current.postMessage(payload);
      if (globalChannelRef.current) globalChannelRef.current.postMessage(payload);
    } catch (err) {}

    // 2. Storage event
    try {
      localStorage.setItem(`trip_${tripId}_sos_event`, JSON.stringify(payload));
      localStorage.setItem(`travelsync_global_sos_beacon`, JSON.stringify(payload));
    } catch (e) {}
  };

  // Immediate broadcast when SOS status changes or on mount
  useEffect(() => {
    if (myPosition) {
      broadcastMyLocation(myPosition.lat, myPosition.lng, isSosActive);
    }
  }, [isSosActive, tripId]);

  // 1. Cross-Window / Cross-Tab Broadcast Synchronization
  useEffect(() => {
    if (!isTracking) {
      setMemberLocations({});
      return;
    }

    const channelName = `travelsync_trip_${tripId || "global"}_live`;
    const channel = new BroadcastChannel(channelName);
    broadcastChannelRef.current = channel;

    const globalChannel = new BroadcastChannel("travelsync_global_live_channel");
    globalChannelRef.current = globalChannel;

    const handleSosAlert = (data) => {
      const alertKey = data.clientId || data.userEmail;
      if (data.isSos && !notifiedSosRef.current.has(alertKey)) {
        notifiedSosRef.current.add(alertKey);
        playEmergencyChime();
        toast.error(`🚨 EMERGENCY: ${data.userName || "Family Member"} is Lost! Broadcasting live SOS beacon.`, {
          duration: 8000,
          id: `sos_toast_${alertKey}`,
        });
        addNotification({
          title: `🚨 EMERGENCY: ${data.userName || "Family Member"} is Lost!`,
          message: `${data.userName || "Family Member"} activated an emergency SOS beacon! View live map now.`,
          icon: "🚨",
          type: "SOS",
          link: "/journey",
        });
        if (map && data.latitude && data.longitude) {
          try {
            map.flyTo([data.latitude, data.longitude], 16, { animate: true, duration: 1.5 });
          } catch (e) {}
        }
      } else if (!data.isSos && notifiedSosRef.current.has(alertKey)) {
        notifiedSosRef.current.delete(alertKey);
        toast.success(`${data.userName || "Family Member"} is now safe! ✅`, {
          duration: 4000,
          id: `sos_safe_${alertKey}`,
        });
      }
    };

    const processIncomingLocation = (data) => {
      if (!data || !data.latitude || !data.longitude) return;
      if (data.clientId && data.clientId === clientIdRef.current) return;

      const memberKey = data.clientId || data.userEmail;
      handleSosAlert(data);

      setMemberLocations((prev) => ({
        ...prev,
        [memberKey]: {
          lat: data.latitude,
          lng: data.longitude,
          name: data.userName || data.userEmail?.split("@")[0] || "Companion",
          isSos: Boolean(data.isSos),
          timestamp: data.timestamp || Date.now(),
        },
      }));
    };

    // Check existing stored SOS event immediately on mount
    try {
      const existingTrip = localStorage.getItem(`trip_${tripId}_sos_event`);
      if (existingTrip) processIncomingLocation(JSON.parse(existingTrip));

      const existingGlobal = localStorage.getItem(`travelsync_global_sos_beacon`);
      if (existingGlobal) processIncomingLocation(JSON.parse(existingGlobal));
    } catch (e) {}

    channel.onmessage = (event) => {
      if (event.data) processIncomingLocation(event.data);
    };

    globalChannel.onmessage = (event) => {
      if (event.data) processIncomingLocation(event.data);
    };

    const handleStorage = (e) => {
      if (
        (e.key === `trip_${tripId}_sos_event` || e.key === `travelsync_global_sos_beacon`) &&
        e.newValue
      ) {
        try {
          processIncomingLocation(JSON.parse(e.newValue));
        } catch (err) {}
      }
    };
    window.addEventListener("storage", handleStorage);

    return () => {
      channel.close();
      globalChannel.close();
      window.removeEventListener("storage", handleStorage);
    };
  }, [tripId, isTracking, map]);

  // 2. GPS Geolocation Tracking & Immediate SOS Broadcast
  useEffect(() => {
    if (!isTracking) {
      if (watchIdRef.current) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      return;
    }

    // Direct High-Accuracy Browser GPS Detection
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const userPos = { lat: latitude, lng: longitude };
          setMyPosition(userPos);
          try {
            localStorage.setItem("travelsync_user_gps_coords", JSON.stringify(userPos));
          } catch (e) {}
          broadcastMyLocation(latitude, longitude, isSosActive);
        },
        (error) => {
          console.warn("GPS resolution fallback to home city:", error);
          const basePos = resolveUserBasePosition();
          setMyPosition(basePos);
          broadcastMyLocation(basePos.lat, basePos.lng, isSosActive);
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
      );

      watchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const userPos = { lat: latitude, lng: longitude };
          setMyPosition(userPos);
          try {
            localStorage.setItem("travelsync_user_gps_coords", JSON.stringify(userPos));
          } catch (e) {}
          broadcastMyLocation(latitude, longitude, isSosActive);
        },
        (error) => {
          // Keep existing position
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }
      );
    } else {
      const basePos = resolveUserBasePosition();
      setMyPosition(basePos);
      broadcastMyLocation(basePos.lat, basePos.lng, isSosActive);
    }

    return () => {
      if (watchIdRef.current) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [tripId, isTracking, isSosActive]);

  // Clean up stale locations (e.g., users who disconnected 2 minutes ago)
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setMemberLocations((prev) => {
        const next = { ...prev };
        let changed = false;
        for (const [email, data] of Object.entries(next)) {
          if (now - data.timestamp > 120000) {
            delete next[email];
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* Current User's Own Marker & Radar */}
      {myPosition && (
        <>
          {isSosActive && (
            <Circle
              center={[myPosition.lat, myPosition.lng]}
              radius={80}
              pathOptions={{
                color: "#dc2626",
                fillColor: "#ef4444",
                fillOpacity: 0.3,
                weight: 2,
                dashArray: "6, 6",
              }}
            />
          )}
          <Marker
            position={[myPosition.lat, myPosition.lng]}
            icon={createPulsingIcon(myName || "You", isSosActive, true)}
          >
            <Popup>
              <div className="text-center font-sans p-1 min-w-[180px]">
                <div className="flex items-center justify-center gap-2 mb-1.5">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-black text-xs ${
                      isSosActive ? "bg-red-600 animate-bounce" : "bg-purple-600"
                    }`}
                  >
                    {isSosActive ? "🚨" : (myName ? myName.charAt(0).toUpperCase() : "Y")}
                  </div>
                  <div className="text-left">
                    <h4 className="font-extrabold text-slate-800 text-sm m-0">{myName} (You)</h4>
                    <span className="text-[10px] text-purple-600 font-extrabold">Active Device</span>
                  </div>
                </div>

                {isSosActive && (
                  <div className="my-2 py-1 px-2 rounded-xl bg-red-50 text-red-600 text-[11px] font-extrabold uppercase border border-red-200 animate-pulse">
                    🚨 Your SOS Beacon is Active
                  </div>
                )}
              </div>
            </Popup>
          </Marker>
        </>
      )}

      {/* Companion Markers & Emergency Radar Rings */}
      {Object.entries(memberLocations).map(([email, data]) => {
        const distanceStr = myPosition
          ? calculateDistance(myPosition.lat, myPosition.lng, data.lat, data.lng)
          : null;

        return (
          <React.Fragment key={email}>
            {data.isSos && (
              <Circle
                center={[data.lat, data.lng]}
                radius={90}
                pathOptions={{
                  color: "#dc2626",
                  fillColor: "#ef4444",
                  fillOpacity: 0.35,
                  weight: 2.5,
                  dashArray: "6, 6",
                }}
              />
            )}
            <Marker
              position={[data.lat, data.lng]}
              icon={createPulsingIcon(data.name, data.isSos, false)}
            >
              <Popup>
                <div className="text-center font-sans p-1 min-w-[200px]">
                  <div className="flex items-center gap-2 mb-2 pb-2 border-b border-gray-100">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-extrabold text-xs shadow-md ${
                        data.isSos ? "bg-red-600 animate-bounce" : "bg-blue-600"
                      }`}
                    >
                      {data.isSos ? "🚨" : data.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="text-left flex-1">
                      <h4 className="font-extrabold text-slate-800 text-sm leading-tight m-0">
                        {data.name}
                      </h4>
                      <span className={`text-[10px] font-bold flex items-center gap-1 mt-0.5 ${data.isSos ? "text-red-600" : "text-emerald-600"}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${data.isSos ? "bg-red-500" : "bg-emerald-500"} animate-pulse`}></span>{" "}
                        {data.isSos ? "🚨 SEPARATED / SOS" : "Live Now"}
                      </span>
                    </div>
                  </div>

                  {/* Distance Badge */}
                  {distanceStr && (
                    <div className={`my-1.5 py-1 px-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border ${
                      data.isSos ? "bg-red-50 text-red-700 border-red-200" : "bg-slate-100 text-slate-700 border-slate-200"
                    }`}>
                      <FaLocationArrow className={`${data.isSos ? "text-red-600" : "text-blue-600"} text-[10px]`} />
                      <span>{distanceStr}</span>
                    </div>
                  )}

                  {/* SOS Notice */}
                  {data.isSos && (
                    <div className="my-2 py-1 px-2 rounded-xl bg-red-100 text-red-800 text-[11px] font-black uppercase border border-red-300 animate-pulse shadow-xs">
                      🚨 Member Separated / SOS Active
                    </div>
                  )}

                  {/* Get Directions Link (Google Maps) */}
                  <a
                    href={`https://www.google.com/maps/dir/?api=1${
                      myPosition?.lat && myPosition?.lng ? `&origin=${myPosition.lat},${myPosition.lng}` : ""
                    }&destination=${data.lat},${data.lng}&travelmode=driving`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-2 w-full inline-flex items-center justify-center gap-1.5 font-bold py-2 px-3 rounded-xl text-xs shadow-md transition ${
                      data.isSos
                        ? "bg-red-600 hover:bg-red-700 text-white shadow-red-500/30 ring-2 ring-red-400"
                        : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-blue-500/20"
                    }`}
                  >
                    <FaDirections /> {data.isSos ? "Navigate to Lost Member" : "Get Directions (Maps)"}
                  </a>
                </div>
              </Popup>
            </Marker>
          </React.Fragment>
        );
      })}
    </>
  );
}
