// models/Order.js - Food order database model
const mongoose = require("mongoose");

// Sub-schema for individual order items
const orderItemSchema = new mongoose.Schema({
  // Reference to the menu item
  menuItem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Menu",
    required: true,
  },
  // Name snapshot at time of order (in case menu changes later)
  itemName: {
    type: String,
    required: true,
  },
  // Quantity ordered
  quantity: {
    type: Number,
    required: true,
    min: [1, "Quantity must be at least 1"],
  },
  // Price snapshot at time of order
  price: {
    type: Number,
    required: true,
  },
});

const orderSchema = new mongoose.Schema(
  {
    // Reference to the patient who placed the order
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },
    // Array of ordered items
    items: [orderItemSchema],
    // Current status of the order
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Preparing", "Ready", "Delivered", "Cancelled"],
      default: "Pending",
    },
    // Total order amount
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    // Special instructions from patient
    specialInstructions: {
      type: String,
      trim: true,
      maxlength: [300, "Instructions cannot exceed 300 characters"],
    },
    // Meal type: breakfast, lunch, dinner
    mealType: {
      type: String,
      enum: ["breakfast", "lunch", "dinner", "snack"],
      required: true,
    },
    // Timestamps for status changes (order tracking)
    statusHistory: [
      {
        status: String,
        changedAt: { type: Date, default: Date.now },
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Patient" },
      },
    ],
    // Estimated delivery time
    estimatedDelivery: {
      type: Date,
    },
  },
  {
    timestamps: true, // createdAt = order placement time
  }
);

// Virtual to calculate total items count
orderSchema.virtual("totalItems").get(function () {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
});

module.exports = mongoose.model("Order", orderSchema);
