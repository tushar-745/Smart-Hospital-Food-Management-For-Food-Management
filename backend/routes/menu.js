// routes/menu.js - Menu item routes
const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getMenuItems,
  getMenuItemById,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  getMenuGrouped,
} = require("../controllers/menuController");

// Public route - anyone logged in can view menu
router.get("/", protect, getMenuItems);                 // GET /api/menu
router.get("/grouped", protect, getMenuGrouped);        // GET /api/menu/grouped
router.get("/:id", protect, getMenuItemById);           // GET /api/menu/:id

// Admin-only routes
router.post("/", protect, authorize("admin"), createMenuItem);           // POST /api/menu
router.put("/:id", protect, authorize("admin"), updateMenuItem);         // PUT /api/menu/:id
router.delete("/:id", protect, authorize("admin"), deleteMenuItem);      // DELETE /api/menu/:id

module.exports = router;
