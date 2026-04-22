// src/pages/patient/PatientOrders.js - View and track all patient orders
import React, { useEffect, useState } from "react";
import { ordersAPI } from "../../services/api";

const STATUS_STEPS = ["Pending", "Confirmed", "Preparing", "Ready", "Delivered"];

const PatientOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    fetchOrders();
    // Poll every 30 seconds for status updates
    const interval = setInterval(fetchOrders, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await ordersAPI.getMyOrders();
      setOrders(res.data.orders);
    } catch (err) {
      setError("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    setCancellingId(orderId);
    try {
      await ordersAPI.cancel(orderId);
      fetchOrders(); // Refresh
    } catch (err) {
      alert(err.response?.data?.message || "Cannot cancel this order");
    } finally {
      setCancellingId(null);
    }
  };

  const getBadgeClass = (status) => `badge badge-${status.toLowerCase()}`;

  const getStepIndex = (status) => STATUS_STEPS.indexOf(status);

  if (loading) return <div className="spinner" />;

  return (
    <div style={styles.page}>
      <div className="container" style={{ maxWidth: 800 }}>
        <div className="page-header">
          <h2>📦 My Orders</h2>
          <p>{orders.length} order{orders.length !== 1 ? "s" : ""} placed</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {orders.length === 0 ? (
          <div style={styles.empty}>
            <div style={{ fontSize: "3.5rem" }}>📭</div>
            <h3>No orders yet</h3>
            <p>Your food orders will appear here</p>
          </div>
        ) : (
          <div style={styles.list}>
            {orders.map(order => {
              const isExpanded = expanded === order._id;
              const stepIndex = getStepIndex(order.status);
              const isActive = !["Delivered", "Cancelled"].includes(order.status);

              return (
                <div key={order._id} style={styles.orderCard}>
                  {/* Order header */}
                  <div style={styles.orderHeader} onClick={() => setExpanded(isExpanded ? null : order._id)}>
                    <div>
                      <div style={styles.orderId}>Order #{order._id.slice(-6).toUpperCase()}</div>
                      <div style={styles.orderMeta}>
                        {order.items.length} item{order.items.length > 1 ? "s" : ""} ·
                        ₹{order.totalAmount} · {order.mealType} ·
                        {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>
                    <div style={styles.headerRight}>
                      <span className={getBadgeClass(order.status)}>{order.status}</span>
                      <span style={{ color: "#a0aec0", fontSize: "0.85rem" }}>{isExpanded ? "▲" : "▼"}</span>
                    </div>
                  </div>

                  {/* Progress tracker for active orders */}
                  {isActive && (
                    <div style={styles.progressBar}>
                      {STATUS_STEPS.map((step, i) => (
                        <React.Fragment key={step}>
                          <div style={styles.progressStep}>
                            <div style={{
                              ...styles.progressDot,
                              background: i <= stepIndex ? "#1a6b4a" : "#e2e8f0",
                              color: i <= stepIndex ? "#fff" : "#a0aec0",
                            }}>
                              {i < stepIndex ? "✓" : i + 1}
                            </div>
                            <div style={{ ...styles.progressLabel, color: i <= stepIndex ? "#1a6b4a" : "#a0aec0", fontWeight: i === stepIndex ? 700 : 400 }}>
                              {step}
                            </div>
                          </div>
                          {i < STATUS_STEPS.length - 1 && (
                            <div style={{ ...styles.progressLine, background: i < stepIndex ? "#1a6b4a" : "#e2e8f0" }} />
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  )}

                  {/* Expanded details */}
                  {isExpanded && (
                    <div style={styles.details}>
                      <div style={styles.itemsList}>
                        {order.items.map((item, i) => (
                          <div key={i} style={styles.detailItem}>
                            <span>{item.menuItem?.icon || "🍽️"} {item.itemName}</span>
                            <span style={{ color: "#718096" }}>x{item.quantity}</span>
                            <span style={{ fontWeight: 700 }}>₹{item.price * item.quantity}</span>
                          </div>
                        ))}
                        <div style={{ ...styles.detailItem, borderTop: "2px solid #e2e8f0", paddingTop: "0.75rem", fontWeight: 700 }}>
                          <span>Total</span>
                          <span />
                          <span style={{ color: "#1a6b4a" }}>₹{order.totalAmount}</span>
                        </div>
                      </div>
                      {order.specialInstructions && (
                        <div style={styles.instructions}>
                          📝 <em>{order.specialInstructions}</em>
                        </div>
                      )}
                      {order.status === "Pending" && (
                        <button
                          className="btn btn-danger btn-sm"
                          style={{ marginTop: "0.75rem" }}
                          disabled={cancellingId === order._id}
                          onClick={() => handleCancel(order._id)}
                        >
                          {cancellingId === order._id ? "Cancelling..." : "❌ Cancel Order"}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  page: { padding: "2rem 0", minHeight: "calc(100vh - 64px)" },
  empty: { textAlign: "center", padding: "5rem 2rem", color: "#a0aec0", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem" },
  list: { display: "flex", flexDirection: "column", gap: "1rem" },
  orderCard: { background: "#fff", borderRadius: 14, boxShadow: "0 2px 12px rgba(0,0,0,0.07)", overflow: "hidden" },
  orderHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.25rem 1.5rem", cursor: "pointer" },
  orderId: { fontWeight: 800, fontSize: "0.95rem", fontFamily: "monospace", color: "#1a202c" },
  orderMeta: { fontSize: "0.8rem", color: "#718096", marginTop: "0.2rem", textTransform: "capitalize" },
  headerRight: { display: "flex", alignItems: "center", gap: "0.75rem" },
  progressBar: { display: "flex", alignItems: "center", padding: "0 1.5rem 1.25rem", overflowX: "auto" },
  progressStep: { display: "flex", flexDirection: "column", alignItems: "center", minWidth: 64 },
  progressDot: { width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.7rem", fontWeight: 700, zIndex: 1 },
  progressLabel: { fontSize: "0.62rem", marginTop: "0.35rem", textAlign: "center", fontWeight: 600, whiteSpace: "nowrap" },
  progressLine: { flex: 1, height: 2, minWidth: 20 },
  details: { padding: "0 1.5rem 1.25rem", borderTop: "1px solid #f0f4f1" },
  itemsList: { marginTop: "0.75rem" },
  detailItem: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.5rem 0", fontSize: "0.88rem", color: "#2d3748", gap: "1rem" },
  instructions: { background: "#f7fafc", borderRadius: 8, padding: "0.6rem 0.9rem", fontSize: "0.85rem", color: "#718096", marginTop: "0.75rem" },
};

export default PatientOrders;
