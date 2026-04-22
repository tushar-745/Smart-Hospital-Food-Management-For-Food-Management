// src/components/Navbar.js - Top navigation bar
import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Navigation links based on role
  const patientLinks = [
    { to: "/patient", label: "🏠 Dashboard" },
    { to: "/patient/menu", label: "🍽️ Menu" },
    { to: "/patient/cart", label: "🛒 Cart" },
    { to: "/patient/orders", label: "📦 My Orders" },
  ];
  const adminLinks = [
    { to: "/admin", label: "📊 Dashboard" },
    { to: "/admin/patients", label: "👥 Patients" },
    { to: "/admin/menu", label: "🍽️ Menu" },
    { to: "/admin/orders", label: "📦 All Orders" },
  ];
  const kitchenLinks = [
    { to: "/kitchen", label: "👨‍🍳 Kitchen Orders" },
  ];

  const links =
    user?.role === "admin"
      ? adminLinks
      : user?.role === "kitchen"
      ? kitchenLinks
      : patientLinks;

  const roleColor = {
    admin: "#6b46c1",
    kitchen: "#c2410c",
    patient: "#1a6b4a",
  }[user?.role] || "#1a6b4a";

  const roleBadge = {
    admin: "⚙️ Admin",
    kitchen: "👨‍🍳 Kitchen",
    patient: "🏥 Patient",
  }[user?.role];

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        {/* Logo */}
        <Link to="/" style={styles.logo}>
          <span style={styles.logoIcon}>🏥</span>
          <span>
            <span style={styles.logoMain}>HospitalFood</span>
            <span style={styles.logoSub}> System</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div style={styles.links} className="hide-mobile">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              style={{
                ...styles.link,
                ...(location.pathname === link.to ? styles.linkActive : {}),
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* User info + logout */}
        <div style={styles.userSection} className="hide-mobile">
          <div style={styles.userInfo}>
            <span style={{ ...styles.roleBadge, background: roleColor }}>{roleBadge}</span>
            <span style={styles.userName}>{user?.name}</span>
          </div>
          <button onClick={handleLogout} style={styles.logoutBtn}>
            ← Logout
          </button>
        </div>

        {/* Mobile hamburger */}
        <button
          style={styles.hamburger}
          onClick={() => setMenuOpen(!menuOpen)}
          className="hide-desktop"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div style={styles.mobileMenu}>
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              style={styles.mobileLink}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <hr style={{ borderColor: "#e2e8f0", margin: "0.5rem 0" }} />
          <span style={{ padding: "0.5rem 1rem", fontSize: "0.85rem", color: "#718096" }}>
            {user?.name} · {roleBadge}
          </span>
          <button onClick={handleLogout} style={styles.mobileLogout}>
            ← Logout
          </button>
        </div>
      )}
    </nav>
  );
};

const styles = {
  nav: {
    background: "#fff",
    borderBottom: "2px solid #e2e8f0",
    position: "sticky",
    top: 0,
    zIndex: 100,
    boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
  },
  container: {
    maxWidth: 1200,
    margin: "0 auto",
    padding: "0 1.5rem",
    height: 64,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    textDecoration: "none",
  },
  logoIcon: { fontSize: "1.6rem" },
  logoMain: { fontFamily: "'Fraunces', serif", fontWeight: 700, color: "#1a6b4a", fontSize: "1.1rem" },
  logoSub: { color: "#718096", fontSize: "0.9rem" },
  links: { display: "flex", alignItems: "center", gap: "0.25rem" },
  link: {
    padding: "0.45rem 0.9rem",
    borderRadius: 8,
    fontSize: "0.85rem",
    fontWeight: 600,
    color: "#4a5568",
    textDecoration: "none",
    transition: "all 0.15s",
  },
  linkActive: {
    background: "#f0f9f4",
    color: "#1a6b4a",
  },
  userSection: { display: "flex", alignItems: "center", gap: "1rem" },
  userInfo: { display: "flex", alignItems: "center", gap: "0.5rem" },
  roleBadge: {
    color: "#fff",
    fontSize: "0.7rem",
    fontWeight: 700,
    padding: "0.2rem 0.6rem",
    borderRadius: 999,
    letterSpacing: "0.03em",
  },
  userName: { fontSize: "0.85rem", fontWeight: 600, color: "#2d3748" },
  logoutBtn: {
    background: "transparent",
    border: "2px solid #e2e8f0",
    borderRadius: 8,
    padding: "0.4rem 0.9rem",
    fontSize: "0.8rem",
    fontWeight: 600,
    color: "#718096",
    cursor: "pointer",
    transition: "all 0.15s",
  },
  hamburger: {
    background: "none",
    border: "none",
    fontSize: "1.4rem",
    cursor: "pointer",
    padding: "0.5rem",
  },
  mobileMenu: {
    display: "flex",
    flexDirection: "column",
    background: "#fff",
    borderTop: "1px solid #e2e8f0",
    padding: "0.5rem 0 1rem",
  },
  mobileLink: {
    padding: "0.75rem 1.5rem",
    fontWeight: 600,
    fontSize: "0.9rem",
    color: "#4a5568",
    textDecoration: "none",
  },
  mobileLogout: {
    background: "none",
    border: "none",
    textAlign: "left",
    padding: "0.75rem 1.5rem",
    fontWeight: 600,
    fontSize: "0.9rem",
    color: "#e53e3e",
    cursor: "pointer",
  },
};

export default Navbar;
