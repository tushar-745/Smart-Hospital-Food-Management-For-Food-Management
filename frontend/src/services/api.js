// src/services/api.js - Centralized Axios instance and API call functions
import axios from "axios";

// Create Axios instance pointing to our backend
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
});

// ─── Request Interceptor ──────────────────────────────────────────────────────
// Automatically attach JWT token from localStorage to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ─────────────────────────────────────────────────────
// Handle global errors (e.g. expired token → redirect to login)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — clear storage and reload
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// ─── Auth API ─────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  getProfile: () => api.get("/auth/profile"),
  updateProfile: (data) => api.put("/auth/profile", data),
};

// ─── Menu API ─────────────────────────────────────────────────────────────────
export const menuAPI = {
  getAll: (params) => api.get("/menu", { params }),
  getById: (id) => api.get(`/menu/${id}`),
  getGrouped: () => api.get("/menu/grouped"),
  create: (data) => api.post("/menu", data),
  update: (id, data) => api.put(`/menu/${id}`, data),
  delete: (id) => api.delete(`/menu/${id}`),
};

// ─── Orders API ───────────────────────────────────────────────────────────────
export const ordersAPI = {
  place: (data) => api.post("/orders", data),
  getMyOrders: () => api.get("/orders/my-orders"),
  getAll: (params) => api.get("/orders", { params }),
  getById: (id) => api.get(`/orders/${id}`),
  updateStatus: (id, status) => api.put(`/orders/${id}/status`, { status }),
  cancel: (id) => api.put(`/orders/${id}/cancel`),
  getStats: () => api.get("/orders/stats"),
};

// ─── Admin API ────────────────────────────────────────────────────────────────
export const adminAPI = {
  getDashboard: () => api.get("/admin/dashboard"),
  getAllPatients: (params) => api.get("/admin/patients", { params }),
  getPatientById: (id) => api.get(`/admin/patients/${id}`),
  createUser: (data) => api.post("/admin/patients", data),
  updatePatient: (id, data) => api.put(`/admin/patients/${id}`, data),
  assignDiet: (id, data) => api.put(`/admin/patients/${id}/diet`, data),
  deletePatient: (id) => api.delete(`/admin/patients/${id}`),
};

export default api;
