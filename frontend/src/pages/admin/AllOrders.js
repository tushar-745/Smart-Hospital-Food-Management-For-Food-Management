// src/pages/admin/AllOrders.js - Admin view of all orders with status management
import React, { useEffect, useState } from "react";
import { ordersAPI } from "../../services/api";

const STATUSES = ["Pending", "Confirmed", "Preparing", "Ready", "Delivered", "Cancelled"];

const AllOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [expanded, setExpanded] = useState(null);
  const [updating, setUpdating] = useState(null);

  useEffect(() => { fetchOrders(); }, [filterStatus]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = filterStatus ? { status: filterStatus } : {};
      const res = await ordersAPI.getAll(params);
      setOrders(res.data.orders);
    } catch { setError("Failed to load orders"); }
    finally { setLoading(false); }
  };

  const handleStatusUpdate = async (orderId, status) => {
    setUpdating(orderId);
    try {
      await ordersAPI.updateStatus(orderId, status);
      fetchOrders();
    } catch (err) { alert(err.response?.data?.message || "Update failed"); }
    finally { setUpdating(null); }
  };

  const getBadgeClass = (status) => `badge badge-${status.toLowerCase()}`;

  const counts = STATUSES.reduce((acc, s) => {
    acc[s] = orders.filter(o => o.status === s).length;
    return acc;
  }, {});

  return (
    <div style={styles.page}>
      <div className="container">
        <div className="page-header">
          <h2>📦 All Orders</h2>
          <p>View and manage all patient food orders</p>
        </div>

        {/* Status summary tabs */}
        <div style={styles.tabs}>
          <button style={{ ...styles.tab, ...(filterStatus === "" ? styles.tabActive : {}) }} onClick={() => setFilterStatus("")}>
            All <span style={styles.tabCount}>{orders.length}</span>
          </button>
          {STATUSES.map(s => counts[s] > 0 || filterStatus === s ? (
            <button key={s} style={{ ...styles.tab, ...(filterStatus === s ? styles.tabActive : {}) }} onClick={() => setFilterStatus(s)}>
              {s} <span style={styles.tabCount}>{counts[s]}</span>
            </button>
          ) : null)}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? <div className="spinner" /> : orders.length === 0 ? (
          <div style={styles.empty}>
            <div style={{ fontSize: "3rem" }}>📭</div>
            <p>No orders found</p>
          </div>
        ) : (
          <div style={styles.list}>
            {orders.map(order => (
              <div key={order._id} style={styles.orderCard}>
                {/* Header row */}
                <div style={styles.orderHeader}>
                  <div style={{ cursor: "pointer", flex: 1 }} onClick={() => setExpanded(expanded === order._id ? null : order._id)}>
                    <div style={styles.orderId}>#{order._id.slice(-6).toUpperCase()}</div>
                    <div style={styles.orderMeta}>
                      👤 {order.patientId?.name || "Unknown"} &nbsp;·&nbsp;
                      🏥 {order.patientId?.wardNumber || "—"} &nbsp;·&nbsp;
                      🥗 {order.patientId?.dietType || "—"} &nbsp;·&nbsp;
                      {order.items.length} item(s) &nbsp;·&nbsp;
                      ₹{order.totalAmount} &nbsp;·&nbsp;
                      {order.mealType} &nbsp;·&nbsp;
                      {new Date(order.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                  <div style={styles.headerRight}>
                    <span className={getBadgeClass(order.status)}>{order.status}</span>
                    {/* Status update dropdown */}
                    <select
                      style={styles.statusSelect}
                      value={order.status}
                      disabled={updating === order._id || ["Delivered", "Cancelled"].includes(order.status)}
                      onChange={e => handleStatusUpdate(order._id, e.target.value)}
                    >
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>

                {/* Expanded details */}
                {expanded === order._id && (
                  <div style={styles.details}>
                    <h4 style={{ fontSize: "0.85rem", fontWeight: 700, color: "#4a5568", marginBottom: "0.75rem" }}>ORDER ITEMS</h4>
                    <div style={styles.itemsList}>
                      {order.items.map((item, i) => (
                        <div key={i} style={styles.detailItem}>
                          <span>{item.menuItem?.icon || "🍽️"} {item.itemName}</span>
                          <span style={{ color: "#718096" }}>×{item.quantity}</span>
                          <span style={{ fontWeight: 700, color: "#1a6b4a" }}>₹{item.price * item.quantity}</span>
                        </div>
                      ))}
                      <div style={{ ...styles.detailItem, borderTop: "2px solid #e2e8f0", paddingTop: "0.6rem", fontWeight: 700, marginTop: "0.25rem" }}>
                        <span>Total</span><span /><span style={{ color: "#1a6b4a" }}>₹{order.totalAmount}</span>
                      </div>
                    </div>
                    {order.specialInstructions && (
                      <div style={styles.note}>
                        📝 <em>{order.specialInstructions}</em>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  page: { padding: "2rem 0", minHeight: "calc(100vh - 64px)" },
  tabs: { display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1.5rem" },
  tab: { padding: "0.45rem 1rem", borderRadius: 999, border: "2px solid #e2e8f0", background: "#fff", fontSize: "0.82rem", fontWeight: 600, color: "#718096", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.4rem" },
  tabActive: { background: "#1a6b4a", color: "#fff", borderColor: "#1a6b4a" },
  tabCount: { background: "rgba(255,255,255,0.25)", borderRadius: 999, padding: "0 0.4rem", fontSize: "0.75rem" },
  empty: { textAlign: "center", padding: "4rem", color: "#a0aec0" },
  list: { display: "flex", flexDirection: "column", gap: "0.75rem" },
  orderCard: { background: "#fff", borderRadius: 14, boxShadow: "0 2px 12px rgba(0,0,0,0.07)", overflow: "hidden" },
  orderHeader: { display: "flex", alignItems: "center", gap: "1rem", padding: "1.25rem 1.5rem", flexWrap: "wrap" },
  orderId: { fontWeight: 800, fontFamily: "monospace", color: "#1a202c", fontSize: "0.95rem" },
  orderMeta: { fontSize: "0.78rem", color: "#718096", marginTop: "0.2rem" },
  headerRight: { display: "flex", alignItems: "center", gap: "0.75rem", flexShrink: 0 },
  statusSelect: {
    padding: "0.4rem 0.75rem", borderRadius: 8, border: "2px solid #e2e8f0",
    fontSize: "0.82rem", fontWeight: 600, background: "#f7fafc", cursor: "pointer",
    color: "#2d3748", fontFamily: "inherit",
  },
  details: { padding: "0 1.5rem 1.25rem", borderTop: "1px solid #f0f4f1" },
  itemsList: { display: "flex", flexDirection: "column", gap: "0.4rem" },
  detailItem: { display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.88rem", color: "#2d3748", padding: "0.35rem 0", gap: "1rem" },
  note: { background: "#f7fafc", borderRadius: 8, padding: "0.6rem 0.9rem", fontSize: "0.85rem", color: "#718096", marginTop: "0.75rem" },
};

export default AllOrders;
