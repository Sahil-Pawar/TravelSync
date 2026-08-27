import api from "./axiosConfig";

const documentApi = {
  // Get all documents for a trip
  getTripDocuments: (tripId) => api.get(`/trips/${tripId}/documents`),

  // Upload a document
  uploadDocument: (tripId, file) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post(`/trips/${tripId}/documents`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  // Delete a document
  deleteDocument: (tripId, documentId) => 
    api.delete(`/trips/${tripId}/documents/${documentId}`),

  // Toggle memory status
  toggleMemory: (tripId, documentId) => 
    api.patch(`/trips/${tripId}/documents/${documentId}/toggle-memory`),

  // Get all memories
  getAllMemories: () => api.get(`/memories`),
};

export default documentApi;
