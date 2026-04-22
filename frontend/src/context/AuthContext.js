// src/context/AuthContext.js - Global authentication state management
import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

// Create the Auth context
const AuthContext = createContext(null);

// Custom hook for easy access to auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

// Auth Provider component - wraps the entire app
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);       // Current logged-in user
  const [loading, setLoading] = useState(true); // Initial auth check loading state

  // On app load, check if a JWT token exists in localStorage
  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
        // Set the token in Axios default headers for all future requests
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      } catch {
        // If parsing fails, clear corrupted storage
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    }
    setLoading(false);
  }, []);

  // Login function - stores token and user in state + localStorage
  const login = (token, userData) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    setUser(userData);
  };

  // Logout function - clears all auth data
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    delete api.defaults.headers.common["Authorization"];
    setUser(null);
  };

  // Update user info in state and localStorage (e.g. after profile update)
  const updateUser = (updatedData) => {
    const newUser = { ...user, ...updatedData };
    setUser(newUser);
    localStorage.setItem("user", JSON.stringify(newUser));
  };

  const value = {
    user,
    loading,
    login,
    logout,
    updateUser,
    isAuthenticated: !!user,
    isAdmin: user?.role === "admin",
    isKitchen: user?.role === "kitchen",
    isPatient: user?.role === "patient",
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
