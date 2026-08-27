import api from "./axiosConfig";

const expenseApi = {
  // Get all expenses for current user
  getMyExpenses: () => api.get("/expenses"),

  // Get expenses filtered by trip
  getExpensesByTrip: (tripId) => api.get(`/expenses/trip/${tripId}`),

  // Add a new expense
  addExpense: (data) => api.post("/expenses", data),

  // Delete an expense by ID
  deleteExpense: (id) => api.delete(`/expenses/${id}`),

  // Payment Records (Client Package Payments, Member Contributions, Settlements)
  getPaymentsByTrip: (tripId) => api.get(`/expenses/payments/trip/${tripId}`),
  addPaymentRecord: (data) => api.post("/expenses/payments", data),
  deletePaymentRecord: (id) => api.delete(`/expenses/payments/${id}`),
};

export default expenseApi;

