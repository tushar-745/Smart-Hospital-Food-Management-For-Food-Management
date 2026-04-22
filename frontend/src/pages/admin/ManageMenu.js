// src/pages/admin/ManageMenu.js - Full CRUD for menu items
import React, { useEffect, useState } from "react";
import { menuAPI } from "../../services/api";

const DIET_TYPES = ["normal", "diabetic", "liquid", "low-sodium", "vegetarian", "high-protein"];
const CATEGORIES = ["breakfast", "lunch", "dinner", "snack"];
const EMPTY_FORM = { itemName: "", description: "", dietType: "normal", price: "", category: "lunch", calories: "", icon: "🍽️", isAvailable: true };

const FOOD_ICONS = ["🍽️","🍚","🥘","🍲","🫓","🥣","🥦","🍗","🐟","🥚","🧆","🌱","🍵","🥛","🥥","🍊","🍎","🥗","🍛","🫔","🍜","🧆","🫕"];

const ManageMenu = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [filterDiet, setFilterDiet] = useState("all");

  useEffect(() => { fetchMenu(); }, []);

  const fetchMenu = async () => {
    setLoading(true);
    try {
      const params = filterDiet !== "all" ? { dietType: filterDiet } : {};
      const res = await menuAPI.getAll(params);
      setItems(res.data.menuItems);
    } catch { setError("Failed to load menu"); }
    finally { setLoading(false); }
  };

  // Re-fetch when filter changes
  useEffect(() => { fetchMenu(); }, [filterDiet]);

  const openCreate = () => { setEditItem(null); setForm(EMPTY_FORM); setShowModal(true); };
  const openEdit = (item) => { setEditItem(item); setForm({ itemName: item.itemName, description: item.description || "", dietType: item.dietType, price: item.price, category: item.category, calories: item.calories || "", icon: item.icon, isAvailable: item.isAvailable }); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSubmitting(true); setError("");
    try {
      const payload = { ...form, price: parseFloat(form.price), calories: form.calories ? parseInt(form.calories) : undefined };
      if (editItem) { await menuAPI.update(editItem._id, payload); flash("✅ Item updated!"); }
      else { await menuAPI.create(payload); flash("✅ Item created!"); }
      setShowModal(false); fetchMenu();
    } catch (err) { setError(err.response?.data?.message || "Failed to save item"); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try { await menuAPI.delete(id); flash("🗑️ Item deleted"); fetchMenu(); }
    catch { alert("Delete failed"); }
  };

  const handleToggle = async (item) => {
    try { await menuAPI.update(item._id, { isAvailable: !item.isAvailable }); fetchMenu(); }
    catch { alert("Update failed"); }
  };

  const flash = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(""), 3000); };

  const dietColors = { normal: "#1a6b4a", diabetic: "#6b46c1", liquid: "#3182ce", "low-sodium": "#c2410c", vegetarian: "#2d6a4f", "high-protein": "#b45309" };

  return (
    <div style={styles.page}>
      <div className="container">
        <div style={styles.header}>
          <div className="page-header" style={{ margin: 0 }}>
            <h2>🍽️ Manage Menu</h2>
            <p>{items.length} items</p>
          </div>
          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
            <select className="form-control" value={filterDiet} onChange={e => setFilterDiet(e.target.value)} style={{ width: "auto" }}>
              <option value="all">All Diets</option>
              {DIET_TYPES.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <button className="btn btn-primary" onClick={openCreate}>+ Add Item</button>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {loading ? <div className="spinner" /> : (
          <div style={styles.grid}>
            {items.map(item => (
              <div key={item._id} style={{ ...styles.card, opacity: item.isAvailable ? 1 : 0.6 }}>
                <div style={styles.cardTop}>
                  <div style={styles.icon}>{item.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={styles.itemName}>{item.itemName}</div>
                    <div style={styles.itemDesc}>{item.description}</div>
                  </div>
                  <div style={styles.price}>₹{item.price}</div>
                </div>
                <div style={styles.tags}>
                  <span style={{ ...styles.tag, background: (dietColors[item.dietType] || "#718096") + "18", color: dietColors[item.dietType] || "#718096" }}>
                    {item.dietType}
                  </span>
                  <span style={{ ...styles.tag, background: "#edf2f7", color: "#4a5568" }}>{item.category}</span>
                  {item.calories && <span style={{ ...styles.tag, background: "#fef3c7", color: "#92400e" }}>🔥 {item.calories}</span>}
                  <span style={{ ...styles.tag, background: item.isAvailable ? "#f0fff4" : "#fff5f5", color: item.isAvailable ? "#276749" : "#c53030" }}>
                    {item.isAvailable ? "Available" : "Unavailable"}
                  </span>
                </div>
                <div style={styles.actions}>
                  <button className="btn btn-outline btn-sm" onClick={() => handleToggle(item)}>
                    {item.isAvailable ? "⛔ Disable" : "✅ Enable"}
                  </button>
                  <button className="btn btn-outline btn-sm" onClick={() => openEdit(item)}>✏️ Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item._id, item.itemName)}>🗑️</button>
                </div>
              </div>
            ))}
            {items.length === 0 && (
              <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "4rem", color: "#a0aec0" }}>
                <div style={{ fontSize: "3rem" }}>🍽️</div>
                <p>No menu items found</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div style={styles.overlay} onClick={() => setShowModal(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>{editItem ? "✏️ Edit Menu Item" : "➕ Add Menu Item"}</h3>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSubmit}>
              {/* Icon picker */}
              <div className="form-group">
                <label>Icon</label>
                <div style={styles.iconPicker}>
                  {FOOD_ICONS.map(ic => (
                    <button type="button" key={ic} style={{ ...styles.iconBtn, ...(form.icon === ic ? styles.iconBtnActive : {}) }} onClick={() => setForm({ ...form, icon: ic })}>
                      {ic}
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label>Item Name *</label>
                <input className="form-control" value={form.itemName} onChange={e => setForm({ ...form, itemName: e.target.value })} required placeholder="e.g. Oats Porridge" />
              </div>
              <div className="form-group">
                <label>Description</label>
                <input className="form-control" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Short description..." />
              </div>
              <div style={{ display: "flex", gap: "1rem" }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Diet Type *</label>
                  <select className="form-control" value={form.dietType} onChange={e => setForm({ ...form, dietType: e.target.value })}>
                    {DIET_TYPES.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Category</label>
                  <select className="form-control" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: "flex", gap: "1rem" }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Price (₹) *</label>
                  <input className="form-control" type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required min="0" step="0.01" />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Calories</label>
                  <input className="form-control" type="number" value={form.calories} onChange={e => setForm({ ...form, calories: e.target.value })} min="0" placeholder="Optional" />
                </div>
              </div>
              <div className="form-group">
                <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer" }}>
                  <input type="checkbox" checked={form.isAvailable} onChange={e => setForm({ ...form, isAvailable: e.target.checked })} />
                  Available for ordering
                </label>
              </div>
              <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? "Saving..." : editItem ? "Update" : "Create"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  page: { padding: "2rem 0", minHeight: "calc(100vh - 64px)" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem" },
  card: { background: "#fff", borderRadius: 14, padding: "1.25rem", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", display: "flex", flexDirection: "column", gap: "0.75rem" },
  cardTop: { display: "flex", alignItems: "flex-start", gap: "0.75rem" },
  icon: { fontSize: "2rem", flexShrink: 0 },
  itemName: { fontWeight: 700, fontSize: "0.95rem", color: "#1a202c" },
  itemDesc: { fontSize: "0.78rem", color: "#718096", marginTop: "0.15rem" },
  price: { fontWeight: 800, color: "#1a6b4a", fontSize: "1rem", flexShrink: 0 },
  tags: { display: "flex", flexWrap: "wrap", gap: "0.35rem" },
  tag: { fontSize: "0.7rem", fontWeight: 700, padding: "0.15rem 0.55rem", borderRadius: 999 },
  actions: { display: "flex", gap: "0.4rem", flexWrap: "wrap" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, padding: "1rem" },
  modal: { background: "#fff", borderRadius: 16, padding: "2rem", width: "100%", maxWidth: 520, maxHeight: "90vh", overflowY: "auto" },
  modalTitle: { fontFamily: "'Fraunces', serif", fontSize: "1.3rem", marginBottom: "1.25rem", color: "#1a202c" },
  iconPicker: { display: "flex", flexWrap: "wrap", gap: "0.35rem", background: "#f7fafc", padding: "0.75rem", borderRadius: 8 },
  iconBtn: { width: 36, height: 36, fontSize: "1.2rem", border: "2px solid transparent", borderRadius: 8, background: "#fff", cursor: "pointer" },
  iconBtnActive: { borderColor: "#1a6b4a", background: "#f0f9f4" },
};

export default ManageMenu;
