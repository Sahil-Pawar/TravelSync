import { useState, useEffect, useMemo } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useTranslation } from "react-i18next";
import documentApi from "../../api/documentApi";
import {
  FaCalendarAlt,
  FaTimes,
  FaSpinner,
  FaCamera,
  FaMapMarkerAlt,
  FaImages,
} from "react-icons/fa";
import { format } from "date-fns";
import toast from "react-hot-toast";

function MemoriesPage() {
  const { t } = useTranslation();
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [selectedTripFilter, setSelectedTripFilter] = useState("ALL");

  useEffect(() => {
    fetchMemories();
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelectedPhoto(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const fetchMemories = async () => {
    try {
      setLoading(true);
      const response = await documentApi.getAllMemories();
      setMemories(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Failed to fetch memories", error);
      toast.error("Failed to load global memories");
    } finally {
      setLoading(false);
    }
  };

  const tripCollections = useMemo(() => {
    const names = Array.from(new Set(memories.map((m) => m.tripName).filter(Boolean)));
    return ["ALL", ...names];
  }, [memories]);

  const filteredMemories = useMemo(() => {
    if (selectedTripFilter === "ALL") return memories;
    return memories.filter((m) => m.tripName === selectedTripFilter);
  }, [memories, selectedTripFilter]);

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6 pb-12">
        {/* Editorial Header */}
        <div className="relative overflow-hidden ts-hero-gradient rounded-3xl p-7 sm:p-10 text-white shadow-[0_18px_40px_-14px_rgba(23,107,135,0.35)]">
          <div className="absolute -right-12 -bottom-12 w-72 h-72 rounded-full bg-[#FF8A65]/18 blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/90 bg-white/15 border border-white/20 px-3 py-1 rounded-full mb-3">
                <FaImages className="text-[#FFD1C2]" /> Family Vault
              </span>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                {t("memories.title", "Travel Memories")}
              </h1>
              <p className="text-white/80 text-xs sm:text-sm max-w-2xl mt-2 leading-relaxed">
                {t(
                  "memories.subtitle",
                  "Preserve favorite moments, scenic frames, and shared family stories from every trip."
                )}
              </p>
            </div>

            {memories.length > 0 && (
              <div className="bg-white/15 backdrop-blur-md border border-white/20 px-4 py-2.5 rounded-2xl text-right shrink-0">
                <p className="text-2xl font-extrabold leading-none">{memories.length}</p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-white/80 mt-1">
                  Photos Saved
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Destination Collection Filter Chips */}
        {!loading && tripCollections.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {tripCollections.map((collection) => {
              const active = selectedTripFilter === collection;
              return (
                <button
                  key={collection}
                  onClick={() => setSelectedTripFilter(collection)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition border cursor-pointer ${
                    active
                      ? "bg-[#176B87] text-white border-[#176B87] shadow-sm"
                      : "bg-white text-[#5B7083] border-slate-200/80 hover:border-[#64B5D0] hover:text-[#176B87]"
                  }`}
                >
                  {collection === "ALL" ? "All Collections" : collection}
                </button>
              );
            })}
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
            {[260, 190, 290, 210, 270, 220].map((h, i) => (
              <div
                key={i}
                className="ts-skeleton rounded-3xl break-inside-avoid"
                style={{ height: `${h}px` }}
              />
            ))}
          </div>
        ) : filteredMemories.length === 0 ? (
          <div className="ts-card text-center py-20 px-6 space-y-3">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[#E6F2F6] text-[#176B87] flex items-center justify-center text-2xl">
              <FaCamera />
            </div>
            <h2 className="text-xl font-extrabold text-[#172B3A]">
              {t("memories.no_memories_yet", "No Memories Yet")}
            </h2>
            <p className="text-[#5B7083] text-xs sm:text-sm max-w-md mx-auto">
              Open any trip's Documents tab to upload photos and feature them here in your shared family gallery.
            </p>
          </div>
        ) : (
          /* Pinterest-style Masonry Grid */
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
            {filteredMemories.map((memory) => (
              <article
                key={memory.id}
                onClick={() => setSelectedPhoto(memory)}
                className="break-inside-avoid group relative bg-white rounded-3xl overflow-hidden border border-slate-200/70 shadow-[0_2px_12px_-4px_rgba(23,43,58,0.06)] hover:shadow-[0_18px_36px_-10px_rgba(23,107,135,0.2)] transition-all duration-300 cursor-pointer"
              >
                <div className="relative overflow-hidden bg-slate-100">
                  <img
                    src={memory.fileUrl}
                    alt={memory.caption}
                    className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#172B3A]/75 via-transparent to-black/10 opacity-80 group-hover:opacity-100 transition-opacity duration-300" />

                  <span className="absolute top-3.5 left-3.5 bg-white/90 backdrop-blur-md text-[#172B3A] text-[10px] font-bold px-3 py-1 rounded-full shadow-sm inline-flex items-center gap-1">
                    <FaMapMarkerAlt className="text-[#FF8A65] text-[9px]" />
                    {memory.tripName}
                  </span>

                  <div className="absolute bottom-3.5 left-4 right-4 text-white">
                    <h3 className="font-bold text-sm sm:text-base leading-snug line-clamp-2">
                      {memory.caption}
                    </h3>
                    {memory.uploadedAt && (
                      <p className="flex items-center gap-1.5 text-[11px] text-white/80 mt-1">
                        <FaCalendarAlt className="text-[10px]" />
                        {format(new Date(memory.uploadedAt), "MMM d, yyyy")}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Lightbox Modal */}
        {selectedPhoto && (
          <div
            onClick={() => setSelectedPhoto(null)}
            className="fixed inset-0 z-50 bg-[#0B1C28]/85 backdrop-blur-md flex items-center justify-center p-4 animate-page-enter"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full max-h-[90vh] bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col"
            >
              <button
                onClick={() => setSelectedPhoto(null)}
                aria-label="Close photo preview"
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center transition cursor-pointer"
              >
                <FaTimes />
              </button>
              <div className="overflow-hidden flex-1 flex items-center justify-center bg-[#0B1C28]">
                <img
                  src={selectedPhoto.fileUrl}
                  alt={selectedPhoto.caption}
                  className="max-w-full max-h-[72vh] object-contain"
                />
              </div>
              <div className="p-5 sm:p-6 bg-white flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                <div>
                  <h3 className="font-extrabold text-[#172B3A] text-base sm:text-lg">
                    {selectedPhoto.caption}
                  </h3>
                  <p className="text-xs text-[#5B7083] flex items-center gap-2 mt-0.5">
                    <FaMapMarkerAlt className="text-[#FF8A65] text-[10px]" />
                    <span>{selectedPhoto.tripName}</span>
                    {selectedPhoto.uploadedAt && (
                      <span>• {format(new Date(selectedPhoto.uploadedAt), "MMM d, yyyy")}</span>
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default MemoriesPage;
