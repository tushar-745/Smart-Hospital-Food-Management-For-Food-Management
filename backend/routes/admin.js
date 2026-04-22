// routes/admin.js - Admin management routes
const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getAllPatients,
  getPatientById,
  createUser,
  updatePatient,
  assignDietPlan,
  deletePatient,
  getDashboardStats,
} = require("../controllers/adminController");

// All routes require authentication AND admin role
router.use(protect, authorize("admin"));

router.get("/dashboard", getDashboardStats);             // GET /api/admin/dashboard
router.get("/patients", getAllPatients);                  // GET /api/admin/patients
router.post("/patients", createUser);                    // POST /api/admin/patients
router.get("/patients/:id", getPatientById);             // GET /api/admin/patients/:id
router.put("/patients/:id", updatePatient);              // PUT /api/admin/patients/:id
router.put("/patients/:id/diet", assignDietPlan);        // PUT /api/admin/patients/:id/diet
router.delete("/patients/:id", deletePatient);           // DELETE /api/admin/patients/:id

module.exports = router;
