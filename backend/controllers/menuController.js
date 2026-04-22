// controllers/menuController.js - Handles all menu item operations
const Menu = require("../models/Menu");

// ─── Get All Menu Items (optionally filtered by diet type) ────────────────────
// GET /api/menu or GET /api/menu?dietType=diabetic
const getMenuItems = async (req, res) => {
  try {
    const { dietType, category, available } = req.query;

    // Build filter object dynamically
    let filter = {};
    if (dietType) filter.dietType = dietType;
    if (category) filter.category = category;
    if (available !== undefined) filter.isAvailable = available === "true";

    // Fetch and sort by category then name
    const menuItems = await Menu.find(filter).sort({ category: 1, itemName: 1 });

    res.status(200).json({
      count: menuItems.length,
      menuItems,
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching menu items", error: error.message });
  }
};

// ─── Get Single Menu Item ─────────────────────────────────────────────────────
// GET /api/menu/:id
const getMenuItemById = async (req, res) => {
  try {
    const menuItem = await Menu.findById(req.params.id);
    if (!menuItem) {
      return res.status(404).json({ message: "Menu item not found" });
    }
    res.status(200).json(menuItem);
  } catch (error) {
    res.status(500).json({ message: "Error fetching menu item", error: error.message });
  }
};

// ─── Create New Menu Item (Admin Only) ───────────────────────────────────────
// POST /api/menu
const createMenuItem = async (req, res) => {
  try {
    const { itemName, description, dietType, price, category, calories, icon } = req.body;

    // Validate required fields
    if (!itemName || !dietType || !price) {
      return res.status(400).json({ message: "Item name, diet type, and price are required" });
    }

    const menuItem = await Menu.create({
      itemName,
      description,
      dietType,
      price,
      category: category || "lunch",
      calories,
      icon: icon || "🍽️",
    });

    res.status(201).json({ message: "Menu item created successfully", menuItem });
  } catch (error) {
    res.status(500).json({ message: "Error creating menu item", error: error.message });
  }
};

// ─── Update Menu Item (Admin Only) ───────────────────────────────────────────
// PUT /api/menu/:id
const updateMenuItem = async (req, res) => {
  try {
    const menuItem = await Menu.findByIdAndUpdate(req.params.id, req.body, {
      new: true,          // Return the updated document
      runValidators: true, // Run schema validators on update
    });

    if (!menuItem) {
      return res.status(404).json({ message: "Menu item not found" });
    }

    res.status(200).json({ message: "Menu item updated successfully", menuItem });
  } catch (error) {
    res.status(500).json({ message: "Error updating menu item", error: error.message });
  }
};

// ─── Delete Menu Item (Admin Only) ───────────────────────────────────────────
// DELETE /api/menu/:id
const deleteMenuItem = async (req, res) => {
  try {
    const menuItem = await Menu.findByIdAndDelete(req.params.id);
    if (!menuItem) {
      return res.status(404).json({ message: "Menu item not found" });
    }
    res.status(200).json({ message: "Menu item deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting menu item", error: error.message });
  }
};

// ─── Get Menu Grouped by Diet Type ───────────────────────────────────────────
// GET /api/menu/grouped
const getMenuGrouped = async (req, res) => {
  try {
    const menuItems = await Menu.find({ isAvailable: true }).sort({ itemName: 1 });

    // Group items by dietType
    const grouped = menuItems.reduce((acc, item) => {
      if (!acc[item.dietType]) {
        acc[item.dietType] = [];
      }
      acc[item.dietType].push(item);
      return acc;
    }, {});

    res.status(200).json(grouped);
  } catch (error) {
    res.status(500).json({ message: "Error fetching grouped menu", error: error.message });
  }
};

module.exports = {
  getMenuItems,
  getMenuItemById,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  getMenuGrouped,
};
