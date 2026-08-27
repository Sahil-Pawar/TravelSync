import api from "./axiosConfig";

export const getTripItinerary = (tripId) => {
  return api.get(`/trips/${tripId}/itinerary`);
};

export const addItineraryItem = (tripId, itemData) => {
  return api.post(`/trips/${tripId}/itinerary`, itemData);
};

export const updateItineraryItem = (itemId, itemData) => {
  return api.put(`/itinerary/${itemId}`, itemData);
};

export const toggleItineraryItem = (itemId) => {
  return api.patch(`/itinerary/${itemId}/toggle`);
};

export const deleteItineraryItem = (itemId) => {
  return api.delete(`/itinerary/${itemId}`);
};
