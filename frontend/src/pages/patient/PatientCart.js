// src/pages/patient/PatientCart.js - Cart review and order placement
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ordersAPI } from "../../services/api";

const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snack"];

const PatientCart = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem("cart") || "[]"); }
    catch { return []; }
  });
  const [mealType, setMealType] = useState("lunch");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const saveCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem("cart", JSON.stringify(newCart));
  };

  const updateQty = (itemId, delta) => {
    const updated = cart.map(item =>
      item.menuItemId === itemId ? { ...item, quantity: item.quantity + delta } : item
    ).filter(item => item.quantity > 0);
    saveCart(updated);
  };

  const removeItem = (itemId) => saveCart(cart.filter(c => c.menuItemId !== itemId));

  const clearCart = () => saveCart([]);

  const totalItems = cart.reduce((s, c) => s + c.quantity, 0);
  const subtotal = cart.reduce((s, c) => s + c.price * c.quantity, 0);
  const deliveryFee = subtotal > 0 ? 20 : 0;
  const total = subtotal + deliveryFee;

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return setError("Your cart is empty");
    setLoading(true);
    setError("");
    try {
      await ordersAPI.place({
        items: cart.map(({ menuItemId, quantity }) => ({ menuItemId, quantity })),
        mealType,
        specialInstructions,
      });
      clearCart();
      setSuccess("🎉 Order placed successfully!");
      setTimeout(() => navigate("/patient/orders"), 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0 && !success) {
    return (
      <div style={styles.page}>
        <div className="container" style={{ maxWidth: 600 }}>
          <div style={styles.emptyCart}>
            <div style={{ fontSize: "4rem" }}>🛒</div>
            <h2 style={{ fontFamily: "'Fraunces', serif" }}>Your Cart is Empty</h2>
            <p style={{ color: "#718096" }}>Add some delicious items from the menu!</p>
            <button className="btn btn-primary" onClick={() => navigate("/patient/menu")} style={{ marginTop: "1rem" }}>
              Browse Menu →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div className="container" style={{ maxWidth: 780 }}>
        <div className="page-header">
          <h2>🛒 Your Cart</h2>
          <p>{totalItems} item{totalItems > 1 ? "s" : ""} ready to order</p>
        </div>

        {success && <div className="alert alert-success">{success}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <div style={styles.layout}>
          {/* Cart items */}
          <div style={{ flex: 1 }}>
            <div className="card" style={{ marginBottom: "1rem" }}>
              {cart.map(item => (
                <div key={item.menuItemId} style={styles.cartItem}>
                  <div style={styles.itemIcon}>{item.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={styles.itemName}>{item.itemName}</div>
                    <div style={styles.itemPrice}>₹{item.price} each</div>
                  </div>
                  <div style={styles.qtyControl}>
                    <button style={styles.qtyBtn} onClick={() => updateQty(item.menuItemId, -1)}>−</button>
                    <span style={styles.qtyNum}>{item.quantity}</span>
                    <button style={styles.qtyBtn} onClick={() => updateQty(item.menuItemId, 1)}>+</button>
                  </div>
                  <div style={styles.lineTotal}>₹{item.price * item.quantity}</div>
                  <button style={styles.removeBtn} onClick={() => removeItem(item.menuItemId)} title="Remove">✕</button>
                </div>
              ))}
            </div>

            {/* Meal type selection */}
            <div className="card" style={{ marginBottom: "1rem" }}>
              <h3 style={styles.sectionTitle}>🕐 Meal Type</h3>
              <div style={styles.mealGrid}>
                {MEAL_TYPES.map(type => (
                  <button
                    key={type}
                    style={{ ...styles.mealBtn, ...(mealType === type ? styles.mealBtnActive : {}) }}
                    onClick={() => setMealType(type)}
                  >
                    {type === "breakfast" ? "🌅" : type === "lunch" ? "☀️" : type === "dinner" ? "🌙" : "🍪"} {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Special instructions */}
            <div className="card">
              <h3 style={styles.sectionTitle}>📝 Special Instructions</h3>
              <textarea
                className="form-control"
                rows={3}
                placeholder="Any dietary restrictions, allergies, or preferences..."
                value={specialInstructions}
                onChange={e => setSpecialInstructions(e.target.value)}
                maxLength={300}
              />
              <div style={{ fontSize: "0.75rem", color: "#a0aec0", textAlign: "right", marginTop: "0.25rem" }}>
                {specialInstructions.length}/300
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div style={styles.summary}>
            <div className="card">
              <h3 style={styles.sectionTitle}>📋 Order Summary</h3>
              <div style={styles.summaryLines}>
                <div style={styles.summaryLine}><span>Subtotal ({totalItems} items)</span><span>₹{subtotal}</span></div>
                <div style={styles.summaryLine}><span>Delivery fee</span><span>₹{deliveryFee}</span></div>
                <div style={{ ...styles.summaryLine, ...styles.totalLine }}>
                  <span>Total</span><span>₹{total}</span>
                </div>
              </div>
              <button
                className="btn btn-primary"
                style={{ width: "100%", justifyContent: "center", padding: "0.9rem", marginTop: "1rem", fontSize: "1rem" }}
                onClick={handlePlaceOrder}
                disabled={loading}
              >
                {loading ? "Placing Order..." : "✅ Place Order"}
              </button>
              <button
                style={styles.clearBtn}
                onClick={clearCart}
              >
                🗑️ Clear Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: { padding: "2rem 0", minHeight: "calc(100vh - 64px)" },
  layout: { display: "flex", gap: "1.5rem", alignItems: "flex-start", flexWrap: "wrap" },
  emptyCart: { display: "flex", flexDirection: "column", alignItems: "center", padding: "5rem 2rem", textAlign: "center", gap: "0.75rem" },
  cartItem: { display: "flex", alignItems: "center", gap: "0.75rem", padding: "1rem 0", borderBottom: "1px solid #f0f4f1" },
  itemIcon: { fontSize: "1.5rem", width: 40, textAlign: "center" },
  itemName: { fontWeight: 600, fontSize: "0.9rem", color: "#1a202c" },
  itemPrice: { fontSize: "0.78rem", color: "#718096", marginTop: "0.15rem" },
  qtyControl: { display: "flex", alignItems: "center", gap: "0.4rem", background: "#f7fafc", borderRadius: 8, padding: "0.2rem 0.4rem" },
  qtyBtn: { width: 24, height: 24, borderRadius: 6, border: "none", background: "#1a6b4a", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "1rem" },
  qtyNum: { fontWeight: 800, minWidth: 20, textAlign: "center", fontSize: "0.9rem" },
  lineTotal: { fontWeight: 700, fontSize: "0.95rem", color: "#1a6b4a", minWidth: 60, textAlign: "right" },
  removeBtn: { background: "none", border: "none", color: "#e53e3e", cursor: "pointer", fontSize: "0.9rem", padding: "0.25rem" },
  sectionTitle: { fontFamily: "'Fraunces', serif", fontSize: "1rem", marginBottom: "0.875rem", color: "#2d3748" },
  mealGrid: { display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "0.5rem" },
  mealBtn: { padding: "0.65rem", borderRadius: 8, border: "2px solid #e2e8f0", background: "#f7fafc", fontWeight: 600, fontSize: "0.85rem", cursor: "pointer", textTransform: "capitalize", transition: "all 0.15s" },
  mealBtnActive: { background: "#1a6b4a", color: "#fff", borderColor: "#1a6b4a" },
  summary: { width: 280, flexShrink: 0 },
  summaryLines: { display: "flex", flexDirection: "column", gap: "0.6rem" },
  summaryLine: { display: "flex", justifyContent: "space-between", fontSize: "0.9rem", color: "#4a5568" },
  totalLine: { borderTop: "2px solid #e2e8f0", paddingTop: "0.6rem", fontWeight: 700, fontSize: "1.1rem", color: "#1a202c" },
  clearBtn: { width: "100%", background: "none", border: "2px solid #e2e8f0", borderRadius: 8, padding: "0.6rem", fontSize: "0.85rem", color: "#718096", cursor: "pointer", marginTop: "0.5rem", fontWeight: 600 },
};

export default PatientCart;
