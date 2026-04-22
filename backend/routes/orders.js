// routes/orders.js - Order management routes
const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  placeOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  getOrderStats,
} = require("../controllers/orderController");

// Patient routes
router.post("/", protect, authorize("patient"), placeOrder);                    // POST /api/orders
router.get("/my-orders", protect, authorize("patient"), getMyOrders);           // GET /api/orders/my-orders
router.put("/:id/cancel", protect, authorize("patient"), cancelOrder);          // PUT /api/orders/:id/cancel

// Admin & Kitchen routes
router.get("/", protect, authorize("admin", "kitchen"), getAllOrders);           // GET /api/orders
router.get("/stats", protect, authorize("admin"), getOrderStats);               // GET /api/orders/stats
router.put("/:id/status", protect, authorize("admin", "kitchen"), updateOrderStatus); // PUT /api/orders/:id/status

// Shared route (patient can view their own, admin/kitchen can view all)
router.get("/:id", protect, getOrderById);                                       // GET /api/orders/:id

module.exports = router;
