// src/pages/admin/ManagePatients.js - Full CRUD for patients + diet assignment
import React, { useEffect, useState } from "react";
import { adminAPI } from "../../services/api";

const DIET_TYPES = ["normal", "diabetic", "liquid", "low-sodium", "vegetarian", "high-protein"];
const ROLES = ["patient", "kitchen", "admin"];

const EMPTY_FORM = { name: "", email: "", password: "", age: "", disease: "", dietType: "normal", wardNumber: "", role: "patient" };

const ManagePatients = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null); // null = create mode
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [filterRole, setFilterRole] = useState("patient");
  const [dietModal, setDietModal] = useState(null); // { user, dietType }

  useEffect(() => { fetchUsers(); }, [filterRole]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getAllPatients({ role: filterRole });
      setUsers(res.data.patients);
    } catch (err) {
      setError("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => { setEditUser(null); setForm(EMPTY_FORM); setShowModal(true); };
  const openEdit = (user) => {
    setEditUser(user);
    setForm({ name: user.name, email: user.email, password: "", age: user.age || "", disease: user.disease || "", dietType: user.dietType, wardNumber: user.wardNumber || "", role: user.role });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true); setError("");
    try {
      if (editUser) {
        const { password, ...rest } = form;
        await adminAPI.updatePatient(editUser._id, rest);
        flash("✅ User updated successfully");
      } else {
        await adminAPI.createUser(form);
        flash("✅ User created successfully");
      }
      setShowModal(false);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Operation failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete ${name}? This cannot be undone.`)) return;
    try {
      await adminAPI.deletePatient(id);
      flash("🗑️ User deleted");
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  const handleDietSave = async () => {
    try {
      await adminAPI.assignDiet(dietModal.user._id, { dietType: dietModal.dietType, disease: dietModal.disease });
      flash("✅ Diet plan updated");
      setDietModal(null);
      fetchUsers();
    } catch (err) {
      alert("Failed to update diet");
    }
  };

  const flash = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(""), 3000); };

  return (
    <div style={styles.page}>
      <div className="container">
        <div style={styles.header}>
          <div className="page-header" style={{ margin: 0 }}>
            <h2>👥 Manage Users</h2>
            <p>{users.length} {filterRole}(s) found</p>
          </div>
          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
            {/* Role filter */}
            <select className="form-control" value={filterRole} onChange={e => setFilterRole(e.target.value)} style={{ width: "auto" }}>
              {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}s</option>)}
            </select>
            <button className="btn btn-primary" onClick={openCreate}>+ Add User</button>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {loading ? <div className="spinner" /> : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Diet</th>
                  <th>Ward</th>
                  <th>Disease</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user._id}>
                    <td style={{ fontWeight: 600 }}>{user.name}</td>
                    <td style={{ fontSize: "0.85rem" }}>{user.email}</td>
                    <td><span className="badge" style={{ background: "#edf2f7", color: "#4a5568" }}>{user.role}</span></td>
                    <td>
                      <button style={styles.dietChip} onClick={() => setDietModal({ user, dietType: user.dietType, disease: user.disease || "" })}>
                        {user.dietType} ✏️
                      </button>
                    </td>
                    <td style={{ color: "#718096", fontSize: "0.85rem" }}>{user.wardNumber || "—"}</td>
                    <td style={{ fontSize: "0.85rem" }}>{user.disease || "—"}</td>
                    <td>
                      <span style={{ fontSize: "0.75rem", fontWeight: 700, color: user.isActive ? "#1a6b4a" : "#e53e3e" }}>
                        {user.isActive ? "● Active" : "● Inactive"}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <button className="btn btn-outline btn-sm" onClick={() => openEdit(user)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(user._id, user.name)}>Del</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div style={styles.overlay} onClick={() => setShowModal(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>{editUser ? "✏️ Edit User" : "➕ Add New User"}</h3>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div style={styles.formRow}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Name *</label>
                  <input className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group" style={{ width: 90 }}>
                  <label>Age</label>
                  <input className="form-control" type="number" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} min="0" />
                </div>
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input className="form-control" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
              </div>
              {!editUser && (
                <div className="form-group">
                  <label>Password *</label>
                  <input className="form-control" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required minLength={6} placeholder="min. 6 characters" />
                </div>
              )}
              <div style={styles.formRow}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Role</label>
                  <select className="form-control" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Diet Type</label>
                  <select className="form-control" value={form.dietType} onChange={e => setForm({ ...form, dietType: e.target.value })}>
                    {DIET_TYPES.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <div style={styles.formRow}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Disease</label>
                  <input className="form-control" value={form.disease} onChange={e => setForm({ ...form, disease: e.target.value })} placeholder="e.g. Diabetes" />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Ward No.</label>
                  <input className="form-control" value={form.wardNumber} onChange={e => setForm({ ...form, wardNumber: e.target.value })} placeholder="e.g. W-201" />
                </div>
              </div>
              <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? "Saving..." : editUser ? "Update" : "Create"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Diet Assignment Modal */}
      {dietModal && (
        <div style={styles.overlay} onClick={() => setDietModal(null)}>
          <div style={{ ...styles.modal, maxWidth: 380 }} onClick={e => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>🥗 Assign Diet Plan</h3>
            <p style={{ color: "#718096", marginBottom: "1.25rem", fontSize: "0.9rem" }}>Patient: <strong>{dietModal.user.name}</strong></p>
            <div className="form-group">
              <label>Diet Type</label>
              <select className="form-control" value={dietModal.dietType} onChange={e => setDietModal({ ...dietModal, dietType: e.target.value })}>
                {DIET_TYPES.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Disease / Condition</label>
              <input className="form-control" value={dietModal.disease} onChange={e => setDietModal({ ...dietModal, disease: e.target.value })} placeholder="Enter condition" />
            </div>
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
              <button className="btn btn-outline" onClick={() => setDietModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleDietSave}>Save Diet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  page: { padding: "2rem 0", minHeight: "calc(100vh - 64px)" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" },
  dietChip: { background: "#f0f9f4", color: "#1a6b4a", border: "1px solid #c6f6d5", borderRadius: 6, padding: "0.2rem 0.6rem", fontSize: "0.78rem", fontWeight: 700, cursor: "pointer" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, padding: "1rem" },
  modal: { background: "#fff", borderRadius: 16, padding: "2rem", width: "100%", maxWidth: 520, maxHeight: "90vh", overflowY: "auto" },
  modalTitle: { fontFamily: "'Fraunces', serif", fontSize: "1.3rem", marginBottom: "1.25rem", color: "#1a202c" },
  formRow: { display: "flex", gap: "1rem" },
};

export default ManagePatients;
