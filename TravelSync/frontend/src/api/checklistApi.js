import api from "./axiosConfig";

export const getChecklist = (tripId) => {
  const url = tripId ? `/checklist?tripId=${tripId}` : "/checklist";
  return api.get(url);
};

export const addChecklistItem = (data) => {
  return api.post("/checklist", data);
};

export const updateChecklistItem = (id, data) => {
  return api.put(`/checklist/${id}`, data);
};

export const toggleChecklistItem = (id) => {
  return api.patch(`/checklist/${id}/toggle`);
};

export const resetChecklist = (tripId) => {
  const url = tripId ? `/checklist/reset?tripId=${tripId}` : "/checklist/reset";
  return api.patch(url);
};

export const seedDefaultChecklist = (tripId) => {
  return api.post(`/checklist/seed-defaults/${tripId}`);
};

export const deleteChecklistItem = (id) => {
  return api.delete(`/checklist/${id}`);
};
