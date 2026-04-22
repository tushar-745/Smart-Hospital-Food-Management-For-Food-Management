// src/App.js - Root component with React Router setup
import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";

// Auth pages
import Login from "./pages/Login";
import Register from "./pages/Register";

// Patient pages
import PatientDashboard from "./pages/patient/PatientDashboard";
import PatientMenu from "./pages/patient/PatientMenu";
import PatientCart from "./pages/patient/PatientCart";
import PatientOrders from "./pages/patient/PatientOrders";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManagePatients from "./pages/admin/ManagePatients";
import ManageMenu from "./pages/admin/ManageMenu";
import AllOrders from "./pages/admin/AllOrders";

// Kitchen pages
import KitchenDashboard from "./pages/kitchen/KitchenDashboard";

// Layout
import Navbar from "./components/Navbar";

// ─── Route Guards ─────────────────────────────────────────────────────────────

// Redirect to login if not authenticated
const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="spinner" />;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

// Redirect to their dashboard if wrong role tries to access a route
const RoleRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner" />;
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role)) {
    // Redirect to correct dashboard based on role
    const dashMap = { admin: "/admin", kitchen: "/kitchen", patient: "/patient" };
    return <Navigate to={dashMap[user.role] || "/login"} replace />;
  }
  return children;
};

// ─── App Routes ───────────────────────────────────────────────────────────────
const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Default redirect based on role */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              {user?.role === "admin" ? (
                <Navigate to="/admin" replace />
              ) : user?.role === "kitchen" ? (
                <Navigate to="/kitchen" replace />
              ) : (
                <Navigate to="/patient" replace />
              )}
            </PrivateRoute>
          }
        />

        {/* ── Patient Routes ── */}
        <Route path="/patient" element={
          <RoleRoute allowedRoles={["patient"]}><PatientDashboard /></RoleRoute>
        } />
        <Route path="/patient/menu" element={
          <RoleRoute allowedRoles={["patient"]}><PatientMenu /></RoleRoute>
        } />
        <Route path="/patient/cart" element={
          <RoleRoute allowedRoles={["patient"]}><PatientCart /></RoleRoute>
        } />
        <Route path="/patient/orders" element={
          <RoleRoute allowedRoles={["patient"]}><PatientOrders /></RoleRoute>
        } />

        {/* ── Admin Routes ── */}
        <Route path="/admin" element={
          <RoleRoute allowedRoles={["admin"]}><AdminDashboard /></RoleRoute>
        } />
        <Route path="/admin/patients" element={
          <RoleRoute allowedRoles={["admin"]}><ManagePatients /></RoleRoute>
        } />
        <Route path="/admin/menu" element={
          <RoleRoute allowedRoles={["admin"]}><ManageMenu /></RoleRoute>
        } />
        <Route path="/admin/orders" element={
          <RoleRoute allowedRoles={["admin"]}><AllOrders /></RoleRoute>
        } />

        {/* ── Kitchen Routes ── */}
        <Route path="/kitchen" element={
          <RoleRoute allowedRoles={["kitchen"]}><KitchenDashboard /></RoleRoute>
        } />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
};

// Wrap everything in AuthProvider so all components can access auth state
const App = () => (
  <AuthProvider>
    <Router>
      <AppRoutes />
    </Router>
  </AuthProvider>
);

export default App;