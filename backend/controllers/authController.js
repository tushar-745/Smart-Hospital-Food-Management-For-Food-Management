// controllers/authController.js - Handles user registration and login
const Patient = require("../models/Patient");
const { generateToken } = require("../middleware/auth");

// ─── Register New Patient ─────────────────────────────────────────────────────
// POST /api/auth/register
const registerPatient = async (req, res) => {
  try {
    const { name, email, password, age, disease, dietType, wardNumber } = req.body;

    // Basic validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    // Check if a user with this email already exists
    const existingUser = await Patient.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User with this email already exists" });
    }

    // Create new patient (password hashing happens in the model's pre-save hook)
    const patient = await Patient.create({
      name,
      email,
      password,
      age,
      disease: disease || "General",
      dietType: dietType || "normal",
      wardNumber,
      role: "patient", // Default role for self-registration
    });

    // Return patient info with JWT token
    res.status(201).json({
      message: "Registration successful",
      token: generateToken(patient._id),
      user: {
        _id: patient._id,
        name: patient.name,
        email: patient.email,
        role: patient.role,
        dietType: patient.dietType,
        wardNumber: patient.wardNumber,
      },
    });
  } catch (error) {
    console.error("Register error:", error.message);
    res.status(500).json({ message: "Server error during registration", error: error.message });
  }
};

// ─── Login User ───────────────────────────────────────────────────────────────
// POST /api/auth/login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // Find user by email
    const user = await Patient.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Check if user account is active
    if (!user.isActive) {
      return res.status(403).json({ message: "Account is deactivated. Please contact admin." });
    }

    // Verify password using the model's matchPassword method
    const isPasswordMatch = await user.matchPassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Return user info with JWT token
    res.status(200).json({
      message: "Login successful",
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        dietType: user.dietType,
        disease: user.disease,
        wardNumber: user.wardNumber,
        age: user.age,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ message: "Server error during login", error: error.message });
  }
};

// ─── Get Logged-in User Profile ───────────────────────────────────────────────
// GET /api/auth/profile
const getProfile = async (req, res) => {
  try {
    // req.user is set by the protect middleware
    const user = await Patient.findById(req.user._id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ─── Update User Profile ──────────────────────────────────────────────────────
// PUT /api/auth/profile
const updateProfile = async (req, res) => {
  try {
    const { name, age, wardNumber } = req.body;

    const user = await Patient.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Update allowed fields
    if (name) user.name = name;
    if (age) user.age = age;
    if (wardNumber) user.wardNumber = wardNumber;

    await user.save();
    res.status(200).json({ message: "Profile updated successfully", user });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = { registerPatient, loginUser, getProfile, updateProfile };
