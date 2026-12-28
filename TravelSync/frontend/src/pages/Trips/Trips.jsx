import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import TripHeader from "../../components/trip/TripHeader";
import SearchBar from "../../components/trip/SearchBar";
import FilterChips from "../../components/trip/FilterChips";
import SortDropdown from "../../components/trip/SortDropdown";
import TripList from "../../components/trip/TripList";
import { CardSkeleton } from "../../components/ui/Skeleton";
import { getTrips } from "../../api/tripApi";

function Trips() {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [activeFilter, setActiveFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    setSearchTerm(searchParams.get("q") || "");
  }, [searchParams]);

  useEffect(() => {
    loadTrips();
  }, []);

  const loadTrips = async () => {
    try {
      setLoading(true);
      const response = await getTrips();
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
        if (activeFilter !== "All") {
          const tripStatus = (trip.status || "Upcoming").toLowerCase();
          if (tripStatus !== activeFilter.toLowerCase()) {
            return false;
          }
        }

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
        if (sortBy === "newest") return (b.id || 0) - (a.id || 0);
        if (sortBy === "oldest") return (a.id || 0) - (b.id || 0);
        if (sortBy === "budget-desc") return (Number(b.budget) || 0) - (Number(a.budget) || 0);
        if (sortBy === "budget-asc") return (Number(a.budget) || 0) - (Number(b.budget) || 0);
        if (sortBy === "destination") {
          return (a.destination || a.title || "").localeCompare(b.destination || b.title || "");
        }
        return 0;
      });
  }, [trips, activeFilter, searchTerm, sortBy]);

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        <TripHeader onTripJoined={loadTrips} />

        <div className="ts-card p-5 space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <SearchBar value={searchTerm} onChange={setSearchTerm} />
            <SortDropdown value={sortBy} onChange={setSortBy} />
          </div>

          <div className="flex items-center justify-between flex-wrap gap-3 pt-3 border-t border-slate-100">
            <FilterChips
              activeFilter={activeFilter}
              onSelectFilter={setActiveFilter}
            />
            <span className="text-xs text-[#5B7083] font-semibold">
              Showing {filteredAndSortedTrips.length} of {trips.length} trips
            </span>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : (
          <TripList trips={filteredAndSortedTrips} />
        )}
      </div>
    </DashboardLayout>
  );
}

export default Trips;
