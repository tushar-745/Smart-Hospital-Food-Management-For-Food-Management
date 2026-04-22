// src/pages/kitchen/KitchenDashboard.js - Kitchen staff order management
import React, { useEffect, useState } from "react";
import { ordersAPI } from "../../services/api";

const KITCHEN_FLOW = ["Pending", "Confirmed", "Preparing", "Ready"];
const ALL_ACTIVE = ["Pending", "Confirmed", "Preparing", "Ready"];

const NEXT_STATUS = {
  Pending: "Confirmed",
  Confirmed: "Preparing",
  Preparing: "Ready",
  Ready: "Delivered",
};

const STATUS_COLORS = {
  Pending: { bg: "#fef3c7", color: "#92400e", border: "#fcd34d" },
  Confirmed: { bg: "#dbeafe", color: "#1e40af", border: "#93c5fd" },
  Preparing: { bg: "#fde8d8", color: "#c2410c", border: "#fdba74" },
  Ready: { bg: "#d1fae5", color: "#065f46", border: "#6ee7b7" },
  Delivered: { bg: "#e0f2fe", color: "#0369a1", border: "#7dd3fc" },
};

const KitchenDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(null);
  const [filterStatus, setFilterStatus] = useState("active"); // "active" or specific status
  const [lastRefresh, setLastRefresh] = useState(new Date());

  useEffect(() => {
    fetchOrders();
    // Auto-refresh every 20 seconds for near real-time updates
    const interval = setInterval(() => {
      fetchOrders();
      setLastRefresh(new Date());
    }, 20000);
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async () => {
    try {
      const params = filterStatus !== "active" ? { status: filterStatus } : {};
      const res = await ordersAPI.getAll(params);
      // For "active", filter out delivered/cancelled
      let fetched = res.data.orders;
      if (filterStatus === "active") {
        fetched = fetched.filter(o => ALL_ACTIVE.includes(o.status));
      }
      setOrders(fetched);
    } catch { setError("Failed to fetch orders"); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (!loading) fetchOrders(); }, [filterStatus]);

  const handleAdvance = async (orderId, nextStatus) => {
    if (!window.confirm(`Mark as "${nextStatus}"?`)) return;
    setUpdating(orderId);
    try {
      await ordersAPI.updateStatus(orderId, nextStatus);
      fetchOrders();
    } catch { alert("Failed to update status"); }
    finally { setUpdating(null); }
  };

  // Group by status for board view
  const grouped = KITCHEN_FLOW.reduce((acc, s) => {
    acc[s] = orders.filter(o => o.status === s);
    return acc;
  }, {});

  const totalActive = orders.filter(o => ALL_ACTIVE.includes(o.status)).length;

  return (
    <div style={styles.page}>
      <div className="container">
        {/* Header */}
        <div style={styles.header}>
          <div>
            <h2 style={styles.title}>👨‍🍳 Kitchen Dashboard</h2>
            <p style={styles.subtitle}>
              {totalActive} active order{totalActive !== 1 ? "s" : ""} &nbsp;·&nbsp;
              Last updated: {lastRefresh.toLocaleTimeString("en-IN")}
              <button onClick={() => { fetchOrders(); setLastRefresh(new Date()); }} style={styles.refreshBtn}>🔄</button>
            </p>
          </div>
          <div style={styles.filterBtns}>
            {["active", ...KITCHEN_FLOW].map(s => (
              <button key={s} style={{ ...styles.filterBtn, ...(filterStatus === s ? styles.filterBtnActive : {}) }} onClick={() => setFilterStatus(s)}>
                {s === "active" ? "⚡ Active" : s}
                {s !== "active" && <span style={styles.count}>{grouped[s]?.length || 0}</span>}
              </button>
            ))}
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="spinner" />
        ) : filterStatus === "active" ? (
          // Kanban-style board view
          <div style={styles.board}>
            {KITCHEN_FLOW.map(status => {
              const col = grouped[status];
              const sc = STATUS_COLORS[status];
              return (
                <div key={status} style={styles.column}>
                  <div style={{ ...styles.colHeader, background: sc.bg, borderBottom: `3px solid ${sc.border}` }}>
                    <span style={{ color: sc.color, fontWeight: 800 }}>{status}</span>
                    <span style={{ ...styles.colCount, background: sc.border, color: sc.color }}>{col.length}</span>
                  </div>
                  <div style={styles.colBody}>
                    {col.length === 0 ? (
                      <div style={styles.colEmpty}>No orders here</div>
                    ) : (
                      col.map(order => (
                        <OrderCard
                          key={order._id}
                          order={order}
                          updating={updating}
                          onAdvance={handleAdvance}
                          sc={sc}
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          // List view for filtered status
          <div style={styles.list}>
            {orders.length === 0 ? (
              <div style={styles.empty}>
                <div style={{ fontSize: "3rem" }}>📭</div>
                <p>No {filterStatus} orders</p>
              </div>
            ) : (
              orders.map(order => (
                <OrderCard
                  key={order._id}
                  order={order}
                  updating={updating}
                  onAdvance={handleAdvance}
                  sc={STATUS_COLORS[order.status] || STATUS_COLORS.Pending}
                  wide
                />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Reusable order card component
const OrderCard = ({ order, updating, onAdvance, sc, wide }) => {
  const next = NEXT_STATUS[order.status];
  const timeAgo = (date) => {
    const mins = Math.floor((Date.now() - new Date(date)) / 60000);
    if (mins < 1) return "just now";
    if (mins === 1) return "1 min ago";
    if (mins < 60) return `${mins} mins ago`;
    return `${Math.floor(mins / 60)}h ago`;
  };

  return (
    <div style={{ ...cardStyles.card, ...(wide ? cardStyles.wideCard : {}), borderLeft: `4px solid ${sc.border}` }}>
      <div style={cardStyles.top}>
        <div>
          <div style={cardStyles.id}>#{order._id.slice(-6).toUpperCase()}</div>
          <div style={cardStyles.time}>{timeAgo(order.createdAt)}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontWeight: 700, color: "#1a6b4a", fontSize: "0.95rem" }}>₹{order.totalAmount}</div>
          <div style={{ fontSize: "0.75rem", color: "#718096", textTransform: "capitalize" }}>{order.mealType}</div>
        </div>
      </div>

      <div style={cardStyles.patientInfo}>
        <span>👤 {order.patientId?.name || "Unknown"}</span>
        <span>🏥 {order.patientId?.wardNumber || "—"}</span>
        <span>🥗 {order.patientId?.dietType || "—"}</span>
      </div>

      <div style={cardStyles.itemsList}>
        {order.items.map((item, i) => (
          <div key={i} style={cardStyles.item}>
            <span>{item.menuItem?.icon || "🍽️"} {item.itemName}</span>
            <span style={{ color: "#718096", fontWeight: 700 }}>×{item.quantity}</span>
          </div>
        ))}
      </div>

      {order.specialInstructions && (
        <div style={cardStyles.note}>📝 {order.specialInstructions}</div>
      )}

      {next && (
        <button
          style={{ ...cardStyles.advanceBtn, background: sc.bg, color: sc.color, border: `2px solid ${sc.border}` }}
          disabled={updating === order._id}
          onClick={() => onAdvance(order._id, next)}
        >
          {updating === order._id ? "Updating..." : `→ Mark as ${next}`}
        </button>
      )}
    </div>
  );
};

const cardStyles = {
  card: { background: "#fff", borderRadius: 12, padding: "1rem", boxShadow: "0 2px 8px rgba(0,0,0,0.07)", marginBottom: "0.75rem" },
  wideCard: { marginBottom: "0.75rem" },
  top: { display: "flex", justifyContent: "space-between", marginBottom: "0.6rem" },
  id: { fontWeight: 800, fontFamily: "monospace", color: "#1a202c", fontSize: "0.9rem" },
  time: { fontSize: "0.75rem", color: "#a0aec0", marginTop: "0.15rem" },
  patientInfo: { display: "flex", gap: "0.75rem", flexWrap: "wrap", fontSize: "0.78rem", color: "#4a5568", fontWeight: 600, background: "#f7fafc", borderRadius: 8, padding: "0.4rem 0.6rem", marginBottom: "0.6rem" },
  itemsList: { display: "flex", flexDirection: "column", gap: "0.3rem", marginBottom: "0.6rem" },
  item: { display: "flex", justifyContent: "space-between", fontSize: "0.85rem", color: "#2d3748" },
  note: { background: "#fef9c3", borderRadius: 6, padding: "0.4rem 0.6rem", fontSize: "0.78rem", color: "#92400e", marginBottom: "0.6rem" },
  advanceBtn: { width: "100%", border: "none", borderRadius: 8, padding: "0.6rem", fontWeight: 700, fontSize: "0.85rem", cursor: "pointer", transition: "opacity 0.15s", fontFamily: "inherit" },
};

const styles = {
  page: { padding: "2rem 0", minHeight: "calc(100vh - 64px)", background: "#f0f4f1" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" },
  title: { fontFamily: "'Fraunces', serif", fontSize: "1.8rem", color: "#1a202c" },
  subtitle: { color: "#718096", fontSize: "0.85rem", marginTop: "0.25rem", display: "flex", alignItems: "center", gap: "0.5rem" },
  refreshBtn: { background: "none", border: "none", cursor: "pointer", fontSize: "1rem", padding: "0 0.25rem" },
  filterBtns: { display: "flex", flexWrap: "wrap", gap: "0.5rem" },
  filterBtn: { padding: "0.45rem 1rem", borderRadius: 999, border: "2px solid #e2e8f0", background: "#fff", fontSize: "0.82rem", fontWeight: 600, color: "#718096", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.4rem" },
  filterBtnActive: { background: "#1a6b4a", color: "#fff", borderColor: "#1a6b4a" },
  count: { background: "rgba(255,255,255,0.25)", borderRadius: 999, padding: "0 0.4rem", fontSize: "0.75rem" },
  board: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1rem", alignItems: "start" },
  column: { background: "#fff", borderRadius: 14, overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", minHeight: 200 },
  colHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.875rem 1rem" },
  colCount: { borderRadius: 999, padding: "0.15rem 0.6rem", fontSize: "0.8rem", fontWeight: 800 },
  colBody: { padding: "0.75rem" },
  colEmpty: { textAlign: "center", color: "#a0aec0", fontSize: "0.85rem", padding: "1.5rem" },
  list: { display: "flex", flexDirection: "column", gap: "0.75rem" },
  empty: { textAlign: "center", padding: "4rem", color: "#a0aec0" },
};

export default KitchenDashboard;
