import React, { useEffect, useState, useRef } from "react";
import { Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { FaUserCircle, FaDirections, FaExclamationTriangle, FaLocationArrow } from "react-icons/fa";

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

// Custom pulsing icon (Blue for normal, Red for SOS)
const createPulsingIcon = (name, isSos = false) => {
  return L.divIcon({
    className: "custom-marker-icon",
    html: `
      <div class="relative flex items-center justify-center w-10 h-10">
        <div class="absolute inset-0 ${isSos ? "bg-red-600 animate-ping" : "bg-blue-500 animate-ping"} rounded-full opacity-75"></div>
        <div class="relative w-9 h-9 ${
          isSos 
            ? "bg-red-600 border-2 border-white shadow-lg shadow-red-600/50" 
            : "bg-blue-600 border-2 border-white shadow-lg"
        } rounded-full flex items-center justify-center text-white overflow-hidden font-extrabold text-xs">
          ${isSos ? "🚨" : name.charAt(0).toUpperCase()}
        </div>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });
};

export default function LiveTracker({ tripId, isTracking, isSosActive, onMembersChange }) {
  const map = useMap();
  const watchIdRef = useRef(null);
  const broadcastChannelRef = useRef(null);

  // Current user's own live position
  const [myPosition, setMyPosition] = useState(null);

  // Dictionary of other members' live locations { email: { lat, lng, name, isSos, timestamp } }
  const [memberLocations, setMemberLocations] = useState({});

  const myEmail = localStorage.getItem("userEmail") || `user_${Math.floor(Math.random() * 1000)}@travelsync.com`;
  const myName = localStorage.getItem("userName") || myEmail.split("@")[0];

  useEffect(() => {
    if (onMembersChange) {
      onMembersChange(Object.values(memberLocations));
    }
  }, [memberLocations, onMembersChange]);

  // 1. Cross-Window / Cross-Tab Broadcast Synchronization
  useEffect(() => {
    if (!tripId || !isTracking) {
      setMemberLocations({});
      return;
    }

    const channelName = `travelsync_trip_${tripId}_live`;
    const channel = new BroadcastChannel(channelName);
    broadcastChannelRef.current = channel;

    // Handle incoming messages from other browser tabs/windows
    channel.onmessage = (event) => {
      const data = event.data;
      if (data && data.userEmail && data.userEmail !== myEmail) {
        setMemberLocations((prev) => ({
          ...prev,
          [data.userEmail]: {
            lat: data.latitude,
            lng: data.longitude,
            name: data.userName || data.userEmail.split("@")[0],
            isSos: Boolean(data.isSos),
            timestamp: data.timestamp || Date.now(),
          },
        }));
      }
    };

    // Also listen to window storage events for incognito/isolated windows
    const handleStorage = (e) => {
      if (e.key === `trip_${tripId}_sos_event` && e.newValue) {
        try {
          const data = JSON.parse(e.newValue);
          if (data.userEmail !== myEmail) {
            setMemberLocations((prev) => ({
              ...prev,
              [data.userEmail]: {
                lat: data.latitude,
                lng: data.longitude,
                name: data.userName || data.userEmail.split("@")[0],
                isSos: Boolean(data.isSos),
                timestamp: data.timestamp || Date.now(),
              },
            }));
          }
        } catch (err) {}
      }
    };
    window.addEventListener("storage", handleStorage);

    return () => {
      channel.close();
      window.removeEventListener("storage", handleStorage);
    };
  }, [tripId, isTracking, myEmail]);

  // Helper to broadcast current user's state to all other windows
  const broadcastMyLocation = (lat, lng, sosState) => {
    const payload = {
      userEmail: myEmail,
      userName: myName,
      latitude: lat,
      longitude: lng,
      isSos: Boolean(sosState),
      timestamp: Date.now(),
    };

    // 1. BroadcastChannel (All tabs on same browser profile)
    try {
      if (broadcastChannelRef.current) {
        broadcastChannelRef.current.postMessage(payload);
      }
    } catch (err) {
      // Channel might have closed during unmount
    }

    // 2. Storage event (Cross-window storage synchronization)
    try {
      localStorage.setItem(`trip_${tripId}_sos_event`, JSON.stringify(payload));
    } catch (e) {}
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
};

  const resolveUserBasePosition = () => {
    try {
      const cached = localStorage.getItem("travelsync_user_gps_coords");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed?.lat && parsed?.lng) return parsed;
      }

      const profileStr = localStorage.getItem("travelsync_user_profile");
      if (profileStr) {
        const profile = JSON.parse(profileStr);
        const cityKey = (profile.homeCity || "").toLowerCase().split(",")[0].trim();
        if (CITY_COORDINATES[cityKey]) return CITY_COORDINATES[cityKey];
      }
    } catch (e) {}

    return { lat: 18.5204, lng: 73.8567 }; // Default fallback to Pune
  };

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
      {/* Current User's Own Marker */}
      {myPosition && (
        <Marker
          position={[myPosition.lat, myPosition.lng]}
          icon={createPulsingIcon(myName || "You", isSosActive)}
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
      )}

      {/* Companion Markers */}
      {Object.entries(memberLocations).map(([email, data]) => {
        const distanceStr = myPosition
          ? calculateDistance(myPosition.lat, myPosition.lng, data.lat, data.lng)
          : null;

        return (
          <Marker
            key={email}
            position={[data.lat, data.lng]}
            icon={createPulsingIcon(data.name, data.isSos)}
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
                    <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>{" "}
                      Live Now
                    </span>
                  </div>
                </div>

                {/* Distance Badge */}
                {distanceStr && (
                  <div className="my-1.5 py-1 px-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 border border-slate-200">
                    <FaLocationArrow className="text-blue-600 text-[10px]" />
                    <span>{distanceStr}</span>
                  </div>
                )}

                {/* SOS Notice */}
                {data.isSos && (
                  <div className="my-2 py-1 px-2 rounded-xl bg-red-50 text-red-600 text-[11px] font-extrabold uppercase border border-red-200 animate-pulse">
                    🚨 Member Separated / SOS Active
                  </div>
                )}

                {/* Get Directions Link (Google Maps) */}
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${data.lat},${data.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 w-full inline-flex items-center justify-center gap-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-2 px-3 rounded-xl text-xs shadow-md shadow-blue-500/20 transition"
                >
                  <FaDirections /> Get Directions (Maps)
                </a>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </>
  );
}
