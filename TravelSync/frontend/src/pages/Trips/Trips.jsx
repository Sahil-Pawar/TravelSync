import { useEffect, useState, useMemo } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import TripHeader from "../../components/trip/TripHeader";
import SearchBar from "../../components/trip/SearchBar";
import FilterChips from "../../components/trip/FilterChips";
import SortDropdown from "../../components/trip/SortDropdown";
import TripList from "../../components/trip/TripList";
import { getTrips } from "../../api/tripApi";

function Trips() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    loadTrips();
  }, []);

  const loadTrips = async () => {
    try {
      setLoading(true);
      const response = await getTrips();
      // Always use real DB data — never fall back to mock
      setTrips(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Failed to load trips:", error);
      setTrips([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredAndSortedTrips = useMemo(() => {
    return trips
      .filter((trip) => {
        // Status filter
        if (activeFilter !== "All") {
          const tripStatus = (trip.status || "Upcoming").toLowerCase();
          if (tripStatus !== activeFilter.toLowerCase()) {
            return false;
          }
        }

        // Search filter
        if (searchTerm.trim() !== "") {
          const query = searchTerm.toLowerCase();
          const title = (trip.title || trip.destination || "").toLowerCase();
          const desc = (trip.description || "").toLowerCase();
          const loc = (trip.location || "").toLowerCase();
          return title.includes(query) || desc.includes(query) || loc.includes(query);
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "newest") {
          return (b.id || 0) - (a.id || 0);
        }
        if (sortBy === "oldest") {
          return (a.id || 0) - (b.id || 0);
        }
        if (sortBy === "budget-desc") {
          return (Number(b.budget) || 0) - (Number(a.budget) || 0);
        }
        if (sortBy === "budget-asc") {
          return (Number(a.budget) || 0) - (Number(b.budget) || 0);
        }
        if (sortBy === "destination") {
          const destA = a.destination || a.title || "";
          const destB = b.destination || b.title || "";
          return destA.localeCompare(destB);
        }
        return 0;
      });
  }, [trips, activeFilter, searchTerm, sortBy]);

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-7xl mx-auto pb-12">
        <TripHeader onTripJoined={loadTrips} />

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-5">
          <div className="flex flex-col md:flex-row gap-4">
            <SearchBar value={searchTerm} onChange={setSearchTerm} />
            <SortDropdown value={sortBy} onChange={setSortBy} />
          </div>

          <div className="flex items-center justify-between flex-wrap gap-4 pt-2 border-t border-gray-50">
            <FilterChips
              activeFilter={activeFilter}
              onSelectFilter={setActiveFilter}
            />
            <span className="text-xs text-gray-500 font-medium">
              Showing {filteredAndSortedTrips.length} of {trips.length} trips
            </span>
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-500 text-sm mt-3">Loading your trips...</p>
          </div>
        ) : (
          <TripList trips={filteredAndSortedTrips} />
        )}
      </div>
    </DashboardLayout>
  );
}

export default Trips;