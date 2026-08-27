import api from "./axiosConfig";

export const createTrip = (tripData) => {
    return api.post("/trips", tripData);
};

export const getTrips = () => {
    return api.get("/trips");
};

export const getTripById = (id) => {
    return api.get(`/trips/${id}`);
};

export const updateTrip = (id, tripData) => {
    return api.put(`/trips/${id}`, tripData);
};

export const deleteTrip = (id) => {
    return api.delete(`/trips/${id}`);
};

export const joinTripByCode = (inviteCode) => {
    return api.post("/trips/join", { inviteCode });
};

export const getTripMembers = (tripId) => {
    return api.get(`/trips/${tripId}/members`);
};

export const leaveTrip = (tripId) => {
    return api.delete(`/trips/${tripId}/leave`);
};