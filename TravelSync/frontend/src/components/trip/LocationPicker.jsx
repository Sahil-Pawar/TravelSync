import React, { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet's default icon path issues with bundlers
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

function MapClickHandler({ setPosition }) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });
  return null;
}

export default function LocationPicker({ location, latitude, longitude, onChange }) {
  const [position, setPosition] = useState(
    latitude && longitude ? { lat: latitude, lng: longitude } : null
  );
  const [searchQuery, setSearchQuery] = useState(location || "");
  const [isSearching, setIsSearching] = useState(false);
  const mapRef = useRef();

  useEffect(() => {
    if (latitude && longitude) {
      setPosition({ lat: latitude, lng: longitude });
    }
  }, [latitude, longitude]);

  useEffect(() => {
    setSearchQuery(location || "");
  }, [location]);

  useEffect(() => {
    if (position && onChange) {
      onChange(searchQuery, position.lat, position.lng);
    }
    // eslint-disable-next-line
  }, [position]); 

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);
        setPosition({ lat, lng: lon });
        if (mapRef.current) {
          mapRef.current.flyTo([lat, lon], 13);
        }
        onChange(data[0].display_name.split(",")[0], lat, lon); // Update parent with place name
      } else {
        alert("Location not found.");
      }
    } catch (err) {
      console.error("Search error", err);
    } finally {
      setIsSearching(false);
    }
  };

  const center = position || { lat: 20.5937, lng: 78.9629 }; // Default India

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Search for a place (e.g. Eiffel Tower)"
          value={searchQuery}
          onChange={(e) => {
             setSearchQuery(e.target.value);
             onChange(e.target.value, position?.lat, position?.lng);
          }}
          className="flex-1 border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
        />
        <button
          onClick={handleSearch}
          disabled={isSearching}
          type="button"
          className="px-4 py-2 bg-blue-100 text-blue-700 font-bold rounded-xl hover:bg-blue-200"
        >
          {isSearching ? "..." : "Search"}
        </button>
      </div>
      
      <div className="h-48 rounded-xl overflow-hidden border border-gray-200 shadow-inner" style={{ zIndex: 0 }}>
        <MapContainer
          center={center}
          zoom={position ? 13 : 4}
          scrollWheelZoom={true}
          style={{ height: "100%", width: "100%", zIndex: 0 }}
          ref={mapRef}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          />
          {position && <Marker position={position} />}
          <MapClickHandler setPosition={setPosition} />
        </MapContainer>
      </div>
      <p className="text-[10px] text-gray-400">Click on the map to manually place the pin.</p>
    </div>
  );
}
