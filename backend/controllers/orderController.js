// controllers/orderController.js - Handles all food order operations
const Order = require("../models/Order");
const Menu = require("../models/Menu");
const Patient = require("../models/Patient");

// ─── Place a New Order (Patient) ──────────────────────────────────────────────
// POST /api/orders
const placeOrder = async (req, res) => {
  try {
    const { items, specialInstructions, mealType } = req.body;

    // Validate input
    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Order must contain at least one item" });
    }
    if (!mealType) {
      return res.status(400).json({ message: "Meal type is required (breakfast/lunch/dinner/snack)" });
    }

    // Validate all menu items and calculate total
    let totalAmount = 0;
    const orderItems = [];

    for (const cartItem of items) {
      // Verify the menu item exists and is available
      const menuItem = await Menu.findById(cartItem.menuItemId);
      if (!menuItem) {
        return res.status(404).json({ message: `Menu item ${cartItem.menuItemId} not found` });
      }
      if (!menuItem.isAvailable) {
        return res.status(400).json({ message: `${menuItem.itemName} is currently not available` });
      }

      const itemTotal = menuItem.price * cartItem.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        menuItem: menuItem._id,
        itemName: menuItem.itemName, // Snapshot name
        quantity: cartItem.quantity,
        price: menuItem.price,       // Snapshot price
      });
    }

    // Set estimated delivery (30 minutes from now)
    const estimatedDelivery = new Date(Date.now() + 30 * 60 * 1000);

    // Create the order
    const order = await Order.create({
      patientId: req.user._id,
      items: orderItems,
      totalAmount,
      specialInstructions,
      mealType,
      status: "Pending",
      estimatedDelivery,
      statusHistory: [{ status: "Pending", changedBy: req.user._id }],
    });

    // Populate patient info for response
    await order.populate("patientId", "name wardNumber dietType");

    res.status(201).json({
      message: "Order placed successfully!",
      order,
    });
  } catch (error) {
    console.error("Place order error:", error.message);
    res.status(500).json({ message: "Error placing order", error: error.message });
  }
};

// ─── Get Patient's Own Orders ─────────────────────────────────────────────────
// GET /api/orders/my-orders
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ patientId: req.user._id })
      .populate("items.menuItem", "itemName dietType icon")
      .sort({ createdAt: -1 }); // Most recent first

    res.status(200).json({ count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ message: "Error fetching orders", error: error.message });
  }
};

// ─── Get All Orders (Admin & Kitchen) ────────────────────────────────────────
// GET /api/orders
const getAllOrders = async (req, res) => {
  try {
    const { status, date } = req.query;

    let filter = {};
    if (status) filter.status = status;

    // Filter by date if provided
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      filter.createdAt = { $gte: startOfDay, $lte: endOfDay };
    }

    const orders = await Order.find(filter)
      .populate("patientId", "name wardNumber dietType disease")
      .populate("items.menuItem", "itemName icon")
      .sort({ createdAt: -1 });

    res.status(200).json({ count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ message: "Error fetching orders", error: error.message });
  }
};

// ─── Get Single Order by ID ───────────────────────────────────────────────────
// GET /api/orders/:id
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("patientId", "name wardNumber dietType disease age")
      .populate("items.menuItem", "itemName description icon dietType");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Patients can only view their own orders
    if (
      req.user.role === "patient" &&
      order.patientId._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ message: "Error fetching order", error: error.message });
  }
};

// ─── Update Order Status (Kitchen Staff & Admin) ──────────────────────────────
// PUT /api/orders/:id/status
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    // Validate status value
    const validStatuses = ["Pending", "Confirmed", "Preparing", "Ready", "Delivered", "Cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: `Invalid status. Must be one of: ${validStatuses.join(", ")}` });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Update status and add to history log
    order.status = status;
    order.statusHistory.push({
      status,
      changedAt: new Date(),
      changedBy: req.user._id,
    });

    await order.save();

    await order.populate("patientId", "name wardNumber");

    res.status(200).json({
      message: `Order status updated to ${status}`,
      order,
    });
  } catch (error) {
    res.status(500).json({ message: "Error updating order status", error: error.message });
  }
};

// ─── Cancel Order (Patient - only if Pending) ─────────────────────────────────
// PUT /api/orders/:id/cancel
const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Only the patient who placed the order can cancel it
    if (order.patientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Access denied" });
    }

    // Can only cancel if still Pending
    if (order.status !== "Pending") {
      return res.status(400).json({
        message: `Cannot cancel order. Current status: ${order.status}`,
      });
    }

    order.status = "Cancelled";
    order.statusHistory.push({ status: "Cancelled", changedBy: req.user._id });
    await order.save();

    res.status(200).json({ message: "Order cancelled successfully", order });
  } catch (error) {
    res.status(500).json({ message: "Error cancelling order", error: error.message });
  }
};

// ─── Get Order Statistics (Admin) ────────────────────────────────────────────
// GET /api/orders/stats
const getOrderStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Aggregate order counts by status for today
    const stats = await Order.aggregate([
      { $match: { createdAt: { $gte: today } } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const totalToday = await Order.countDocuments({ createdAt: { $gte: today } });
    const totalRevenue = await Order.aggregate([
      { $match: { status: { $ne: "Cancelled" }, createdAt: { $gte: today } } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);

    res.status(200).json({
      statsBreakdown: stats,
      totalOrdersToday: totalToday,
      todayRevenue: totalRevenue[0]?.total || 0,
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching stats", error: error.message });
  }
};

module.exports = {
  placeOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  getOrderStats,
};
