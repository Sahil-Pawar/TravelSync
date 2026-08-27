import { useState, useEffect } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useTranslation } from "react-i18next";
import documentApi from "../../api/documentApi";
import {
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaTimes,
  FaSpinner,
  FaCamera
} from "react-icons/fa";
import { format } from "date-fns";
import toast from "react-hot-toast";

function MemoriesPage() {
  const { t } = useTranslation();
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  useEffect(() => {
    fetchMemories();
  }, []);

  const fetchMemories = async () => {
    try {
      setLoading(true);
      const response = await documentApi.getAllMemories();
      setMemories(response.data);
    } catch (error) {
      console.error("Failed to fetch memories", error);
      toast.error("Failed to load global memories");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
        {/* Header Section */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-600 to-sky-500 rounded-3xl p-6 sm:p-8 md:p-12 text-white shadow-lg relative overflow-hidden">
          <div className="relative z-10">
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mb-2 sm:mb-4">
              {t('memories.title', 'Your Travel Memories')}
            </h1>
            <p className="text-blue-100 text-sm sm:text-lg max-w-2xl leading-relaxed">
              {t('memories.subtitle', 'Preserve high-resolution photos, scenic moments, and shared smiles from your trips.')}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <FaSpinner className="animate-spin text-4xl text-blue-500" />
          </div>
        ) : memories.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
            <FaCamera className="text-6xl text-slate-200 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-700 mb-2">{t('memories.no_memories_yet', 'No Memories Yet')}</h2>
            <p className="text-gray-500 text-xs sm:text-sm">
              Upload photos inside your trips to feature them here in your shared family vault!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {memories.map((memory) => (
              <div
                key={memory.id}
                className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all duration-300 group flex flex-col"
              >
                {/* Image */}
                <div 
                  className="relative h-64 overflow-hidden cursor-pointer"
                  onClick={() => setSelectedPhoto(memory)}
                >
                  <img
                    src={memory.fileUrl}
                    alt={memory.caption}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-300" />
                  <span className="absolute top-4 left-4 bg-black/40 backdrop-blur-md text-white text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
                    {memory.tripName}
                  </span>
                </div>

                {/* Details */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-800 text-lg line-clamp-1 mb-2" title={memory.caption}>
                      {memory.caption}
                    </h3>
                    <div className="flex items-center gap-4 text-xs text-gray-500 font-medium">
                      <div className="flex items-center gap-1.5">
                        <FaCalendarAlt className="text-blue-500" />
                        <span>{format(new Date(memory.uploadedAt), "MMM d, yyyy")}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal */}
        {selectedPhoto && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="relative max-w-4xl max-h-[90vh] bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col">
              <button
                onClick={() => setSelectedPhoto(null)}
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition"
              >
                <FaTimes />
              </button>
              <div className="overflow-hidden flex-1 flex items-center justify-center bg-black">
                <img
                  src={selectedPhoto.fileUrl}
                  alt={selectedPhoto.caption}
                  className="max-w-full max-h-[75vh] object-contain"
                />
              </div>
              <div className="p-6 bg-white flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">{selectedPhoto.caption}</h3>
                  <p className="text-xs text-gray-500">{selectedPhoto.tripName}</p>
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
