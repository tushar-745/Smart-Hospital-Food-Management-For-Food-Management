// controllers/adminController.js - Admin-only operations for patient management
const Patient = require("../models/Patient");
const Order = require("../models/Order");
const bcrypt = require("bcryptjs");

// ─── Get All Patients ─────────────────────────────────────────────────────────
// GET /api/admin/patients
const getAllPatients = async (req, res) => {
  try {
    const { role, dietType, isActive } = req.query;

    let filter = {};
    if (role) filter.role = role;
    if (dietType) filter.dietType = dietType;
    if (isActive !== undefined) filter.isActive = isActive === "true";

    const patients = await Patient.find(filter)
      .select("-password") // Exclude passwords
      .sort({ createdAt: -1 });

    res.status(200).json({ count: patients.length, patients });
  } catch (error) {
    res.status(500).json({ message: "Error fetching patients", error: error.message });
  }
};

// ─── Get Single Patient by ID ─────────────────────────────────────────────────
// GET /api/admin/patients/:id
const getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id).select("-password");
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }
    res.status(200).json(patient);
  } catch (error) {
    res.status(500).json({ message: "Error fetching patient", error: error.message });
  }
};

// ─── Create User (Admin creates staff/patients) ───────────────────────────────
// POST /api/admin/patients
const createUser = async (req, res) => {
  try {
    const { name, email, password, age, disease, dietType, wardNumber, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    // Check if email already exists
    const exists = await Patient.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: "Email already in use" });
    }

    const user = await Patient.create({
      name,
      email,
      password, // Will be hashed by pre-save hook
      age,
      disease,
      dietType: dietType || "normal",
      wardNumber,
      role: role || "patient",
    });

    res.status(201).json({
      message: "User created successfully",
      user: { ...user._doc, password: undefined },
    });
  } catch (error) {
    res.status(500).json({ message: "Error creating user", error: error.message });
  }
};

// ─── Update Patient (Admin can update diet, ward, status) ─────────────────────
// PUT /api/admin/patients/:id
const updatePatient = async (req, res) => {
  try {
    const { name, age, disease, dietType, wardNumber, role, isActive } = req.body;

    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    // Update fields if provided
    if (name) patient.name = name;
    if (age !== undefined) patient.age = age;
    if (disease) patient.disease = disease;
    if (dietType) patient.dietType = dietType;
    if (wardNumber) patient.wardNumber = wardNumber;
    if (role) patient.role = role;
    if (isActive !== undefined) patient.isActive = isActive;

    await patient.save();

    res.status(200).json({
      message: "Patient updated successfully",
      patient: { ...patient._doc, password: undefined },
    });
  } catch (error) {
    res.status(500).json({ message: "Error updating patient", error: error.message });
  }
};

// ─── Assign Diet Plan to Patient ──────────────────────────────────────────────
// PUT /api/admin/patients/:id/diet
const assignDietPlan = async (req, res) => {
  try {
    const { dietType, disease } = req.body;

    if (!dietType) {
      return res.status(400).json({ message: "Diet type is required" });
    }

    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      { dietType, disease },
      { new: true, runValidators: true }
    ).select("-password");

    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.status(200).json({
      message: `Diet plan updated to '${dietType}' for ${patient.name}`,
      patient,
    });
  } catch (error) {
    res.status(500).json({ message: "Error assigning diet plan", error: error.message });
  }
};

// ─── Delete Patient ───────────────────────────────────────────────────────────
// DELETE /api/admin/patients/:id
const deletePatient = async (req, res) => {
  try {
    // Prevent admin from deleting themselves
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot delete your own account" });
    }

    const patient = await Patient.findByIdAndDelete(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.status(200).json({ message: `Patient '${patient.name}' deleted successfully` });
  } catch (error) {
    res.status(500).json({ message: "Error deleting patient", error: error.message });
  }
};

// ─── Admin Dashboard Summary Stats ───────────────────────────────────────────
// GET /api/admin/dashboard
const getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalPatients,
      activePatients,
      totalOrders,
      todayOrders,
      pendingOrders,
      totalStaff,
    ] = await Promise.all([
      Patient.countDocuments({ role: "patient" }),
      Patient.countDocuments({ role: "patient", isActive: true }),
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: today } }),
      Order.countDocuments({ status: { $in: ["Pending", "Confirmed", "Preparing"] } }),
      Patient.countDocuments({ role: { $in: ["admin", "kitchen"] } }),
    ]);

    // Diet distribution
    const dietDistribution = await Patient.aggregate([
      { $match: { role: "patient" } },
      { $group: { _id: "$dietType", count: { $sum: 1 } } },
    ]);

    // Recent 5 orders
    const recentOrders = await Order.find()
      .populate("patientId", "name wardNumber")
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      totalPatients,
      activePatients,
      totalOrders,
      todayOrders,
      pendingOrders,
      totalStaff,
      dietDistribution,
      recentOrders,
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching dashboard stats", error: error.message });
  }
};

module.exports = {
  getAllPatients,
  getPatientById,
  createUser,
  updatePatient,
  assignDietPlan,
  deletePatient,
  getDashboardStats,
};
