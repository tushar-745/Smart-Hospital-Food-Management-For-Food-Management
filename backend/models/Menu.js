// models/Menu.js - Food menu item database model
const mongoose = require("mongoose");

const menuSchema = new mongoose.Schema(
  {
    // Name of the food item
    itemName: {
      type: String,
      required: [true, "Item name is required"],
      trim: true,
      maxlength: [100, "Item name cannot exceed 100 characters"],
    },
    // Description of the food item
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    // Diet category this item belongs to
    dietType: {
      type: String,
      required: [true, "Diet type is required"],
      enum: ["normal", "diabetic", "liquid", "low-sodium", "vegetarian", "high-protein"],
    },
    // Price of the item
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    // Category: breakfast, lunch, dinner, snack
    category: {
      type: String,
      enum: ["breakfast", "lunch", "dinner", "snack"],
      default: "lunch",
    },
    // Nutritional info (calories per serving)
    calories: {
      type: Number,
      min: 0,
    },
    // Whether this item is currently available
    isAvailable: {
      type: Boolean,
      default: true,
    },
    // Emoji icon for visual display
    icon: {
      type: String,
      default: "🍽️",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Menu", menuSchema);
