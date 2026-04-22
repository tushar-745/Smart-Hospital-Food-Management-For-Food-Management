// routes/auth.js - Authentication routes
const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const {
  registerPatient,
  loginUser,
  getProfile,
  updateProfile,
} = require("../controllers/authController");

// Public routes (no token required)
router.post("/register", registerPatient);   // POST /api/auth/register
router.post("/login", loginUser);            // POST /api/auth/login

// Protected routes (requires valid JWT)
router.get("/profile", protect, getProfile);          // GET /api/auth/profile
router.put("/profile", protect, updateProfile);       // PUT /api/auth/profile

module.exports = router;
