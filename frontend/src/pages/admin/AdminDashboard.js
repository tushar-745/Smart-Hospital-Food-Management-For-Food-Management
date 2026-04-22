// src/pages/admin/AdminDashboard.js - Admin overview with stats
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminAPI } from "../../services/api";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard()
      .then(res => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const getBadgeClass = (status) => `badge badge-${status.toLowerCase()}`;

  if (loading) return <div className="spinner" />;

  const statCards = [
    { label: "Total Patients", val: stats?.totalPatients || 0, icon: "👥", color: "#1a6b4a" },
    { label: "Active Patients", val: stats?.activePatients || 0, icon: "✅", color: "#2d9e6e" },
    { label: "Orders Today", val: stats?.todayOrders || 0, icon: "📦", color: "#3182ce" },
    { label: "Pending Orders", val: stats?.pendingOrders || 0, icon: "⏳", color: "#f4a227" },
    { label: "Total Orders", val: stats?.totalOrders || 0, icon: "📋", color: "#6b46c1" },
    { label: "Staff Members", val: stats?.totalStaff || 0, icon: "👨‍🍳", color: "#c2410c" },
  ];

  return (
    <div style={styles.page}>
      <div className="container">
        <div className="page-header">
          <h2>📊 Admin Dashboard</h2>
          <p>Hospital Food Order Management — Overview</p>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          {statCards.map(card => (
            <div key={card.label} className="stat-card" style={{ borderLeftColor: card.color }}>
              <div style={{ fontSize: "1.5rem" }}>{card.icon}</div>
              <div className="stat-val" style={{ color: card.color }}>{card.val}</div>
              <div className="stat-label">{card.label}</div>
            </div>
          ))}
        </div>

        <div style={styles.grid}>
          {/* Quick Actions */}
          <div className="card">
            <h3 style={styles.sectionTitle}>⚡ Quick Actions</h3>
            <div style={styles.actionList}>
              {[
                { to: "/admin/patients", icon: "👥", label: "Manage Patients", desc: "Add, edit, assign diets", color: "#1a6b4a" },
                { to: "/admin/menu", icon: "🍽️", label: "Manage Menu", desc: "Add or edit food items", color: "#f4a227" },
                { to: "/admin/orders", icon: "📦", label: "View All Orders", desc: "Monitor order status", color: "#3182ce" },
              ].map(action => (
                <Link key={action.to} to={action.to} style={styles.actionItem}>
                  <div style={{ ...styles.actionIcon, color: action.color, background: action.color + "18" }}>
                    {action.icon}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{action.label}</div>
                    <div style={{ fontSize: "0.78rem", color: "#718096" }}>{action.desc}</div>
                  </div>
                  <span style={{ marginLeft: "auto", color: "#cbd5e0" }}>→</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Diet Distribution */}
          <div className="card">
            <h3 style={styles.sectionTitle}>🥗 Diet Distribution</h3>
            {stats?.dietDistribution?.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {stats.dietDistribution.map(({ _id, count }) => {
                  const pct = stats.totalPatients > 0 ? Math.round((count / stats.totalPatients) * 100) : 0;
                  const colors = { normal: "#1a6b4a", diabetic: "#6b46c1", liquid: "#3182ce", "low-sodium": "#c2410c", vegetarian: "#2d6a4f", "high-protein": "#b45309" };
                  const c = colors[_id] || "#718096";
                  return (
                    <div key={_id}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: "0.25rem" }}>
                        <span style={{ fontWeight: 600, textTransform: "capitalize" }}>{_id}</span>
                        <span style={{ color: "#718096" }}>{count} patients ({pct}%)</span>
                      </div>
                      <div style={{ background: "#f0f4f1", borderRadius: 999, height: 8 }}>
                        <div style={{ background: c, width: `${pct}%`, height: 8, borderRadius: 999, transition: "width 0.6s ease" }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p style={{ color: "#a0aec0", fontSize: "0.9rem" }}>No patient data yet</p>
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="card" style={{ marginTop: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h3 style={styles.sectionTitle}>🕐 Recent Orders</h3>
            <Link to="/admin/orders" style={{ color: "#1a6b4a", fontWeight: 700, fontSize: "0.85rem" }}>
              View All →
            </Link>
          </div>
          {stats?.recentOrders?.length > 0 ? (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Patient</th>
                    <th>Ward</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map(order => (
                    <tr key={order._id}>
                      <td style={{ fontFamily: "monospace", fontWeight: 700 }}>#{order._id.slice(-6).toUpperCase()}</td>
                      <td>{order.patientId?.name || "—"}</td>
                      <td>{order.patientId?.wardNumber || "—"}</td>
                      <td style={{ fontWeight: 700, color: "#1a6b4a" }}>₹{order.totalAmount}</td>
                      <td><span className={getBadgeClass(order.status)}>{order.status}</span></td>
                      <td style={{ color: "#718096", fontSize: "0.82rem" }}>
                        {new Date(order.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ color: "#a0aec0", fontSize: "0.9rem" }}>No orders yet today</p>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: { padding: "2rem 0", minHeight: "calc(100vh - 64px)" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1.5rem", marginTop: "1.5rem" },
  sectionTitle: { fontFamily: "'Fraunces', serif", fontSize: "1.1rem", marginBottom: "1.25rem", color: "#2d3748" },
  actionList: { display: "flex", flexDirection: "column", gap: "0.75rem" },
  actionItem: { display: "flex", alignItems: "center", gap: "1rem", padding: "0.875rem", background: "#f7fafc", borderRadius: 10, textDecoration: "none", transition: "background 0.15s" },
  actionIcon: { width: 42, height: 42, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.3rem", flexShrink: 0 },
};

export default AdminDashboard;
