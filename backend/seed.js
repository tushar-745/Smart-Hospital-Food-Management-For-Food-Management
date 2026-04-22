// seed.js - Populates the database with sample data for testing
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const Patient = require("./models/Patient");
const Menu = require("./models/Menu");

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB for seeding");

    // Clear existing data
    await Patient.deleteMany({});
    await Menu.deleteMany({});
    console.log("🗑️  Cleared existing data");

    // ─── Seed Users ─────────────────────────────────────────────────────────
    const users = await Patient.create([
      {
        name: "Dr. Admin",
        email: "admin@hospital.com",
        password: "admin123",
        role: "admin",
        disease: "N/A",
        dietType: "normal",
      },
      {
        name: "Chef Kumar",
        email: "kitchen@hospital.com",
        password: "kitchen123",
        role: "kitchen",
        disease: "N/A",
        dietType: "normal",
      },
      {
        name: "Raj Sharma",
        email: "patient@hospital.com",
        password: "patient123",
        role: "patient",
        age: 45,
        disease: "Type 2 Diabetes",
        dietType: "diabetic",
        wardNumber: "W-201",
      },
      {
        name: "Priya Singh",
        email: "priya@hospital.com",
        password: "patient123",
        role: "patient",
        age: 32,
        disease: "Post-operative Recovery",
        dietType: "liquid",
        wardNumber: "W-105",
      },
      {
        name: "Arjun Mehta",
        email: "arjun@hospital.com",
        password: "patient123",
        role: "patient",
        age: 58,
        disease: "Hypertension",
        dietType: "low-sodium",
        wardNumber: "W-310",
      },
    ]);
    console.log(`👥 Seeded ${users.length} users`);

    // ─── Seed Menu Items ─────────────────────────────────────────────────────
    const menuItems = await Menu.create([
      // Normal diet items
      { itemName: "Vegetable Pulao", description: "Fragrant rice with mixed vegetables", dietType: "normal", price: 80, category: "lunch", calories: 320, icon: "🍚", isAvailable: true },
      { itemName: "Dal Tadka", description: "Yellow lentil soup with spices", dietType: "normal", price: 60, category: "lunch", calories: 180, icon: "🥘", isAvailable: true },
      { itemName: "Idli Sambar", description: "Steamed rice cakes with lentil soup", dietType: "normal", price: 50, category: "breakfast", calories: 200, icon: "🫓", isAvailable: true },
      { itemName: "Chapati with Sabzi", description: "Whole wheat bread with vegetable curry", dietType: "normal", price: 70, category: "dinner", calories: 280, icon: "🫓", isAvailable: true },
      { itemName: "Fruit Salad", description: "Seasonal fresh fruits", dietType: "normal", price: 40, category: "snack", calories: 120, icon: "🍎", isAvailable: true },

      // Diabetic diet items
      { itemName: "Oats Porridge", description: "Low-sugar oats with nuts, no salt", dietType: "diabetic", price: 55, category: "breakfast", calories: 150, icon: "🥣", isAvailable: true },
      { itemName: "Steamed Vegetables", description: "Low-carb steam-cooked veggies", dietType: "diabetic", price: 65, category: "lunch", calories: 90, icon: "🥦", isAvailable: true },
      { itemName: "Brown Rice with Dal", description: "Whole grain rice with protein-rich lentils", dietType: "diabetic", price: 75, category: "lunch", calories: 290, icon: "🍚", isAvailable: true },
      { itemName: "Grilled Paneer", description: "Protein-rich low-fat cottage cheese", dietType: "diabetic", price: 90, category: "dinner", calories: 200, icon: "🧆", isAvailable: true },
      { itemName: "Green Tea with Roasted Chana", description: "Antioxidant tea with fiber-rich snack", dietType: "diabetic", price: 30, category: "snack", calories: 80, icon: "🍵", isAvailable: true },

      // Liquid diet items
      { itemName: "Clear Vegetable Soup", description: "Light broth with strained vegetables", dietType: "liquid", price: 45, category: "lunch", calories: 40, icon: "🍲", isAvailable: true },
      { itemName: "Rice Kanji", description: "Thin rice water with cumin", dietType: "liquid", price: 35, category: "breakfast", calories: 60, icon: "🥤", isAvailable: true },
      { itemName: "Coconut Water", description: "Fresh tender coconut water", dietType: "liquid", price: 40, category: "snack", calories: 45, icon: "🥥", isAvailable: true },
      { itemName: "Fruit Juice (Strained)", description: "Fresh juice without pulp", dietType: "liquid", price: 50, category: "snack", calories: 80, icon: "🍊", isAvailable: true },
      { itemName: "Buttermilk", description: "Thin chilled yogurt drink with mint", dietType: "liquid", price: 25, category: "snack", calories: 35, icon: "🥛", isAvailable: true },

      // Low-sodium diet items
      { itemName: "Unsalted Poha", description: "Flattened rice without salt, with lemon", dietType: "low-sodium", price: 45, category: "breakfast", calories: 160, icon: "🍽️", isAvailable: true },
      { itemName: "Steamed Fish Curry", description: "Low-sodium fish in mild spices", dietType: "low-sodium", price: 110, category: "lunch", calories: 240, icon: "🐟", isAvailable: true },
      { itemName: "Low-Salt Chapati", description: "Whole wheat bread minimal salt", dietType: "low-sodium", price: 50, category: "dinner", calories: 160, icon: "🫓", isAvailable: true },

      // Vegetarian items
      { itemName: "Palak Paneer", description: "Spinach and cottage cheese curry", dietType: "vegetarian", price: 95, category: "lunch", calories: 280, icon: "🥬", isAvailable: true },
      { itemName: "Masoor Dal", description: "Red lentil soup with turmeric", dietType: "vegetarian", price: 60, category: "lunch", calories: 190, icon: "🥘", isAvailable: true },
      { itemName: "Upma", description: "Semolina breakfast with vegetables", dietType: "vegetarian", price: 50, category: "breakfast", calories: 210, icon: "🍽️", isAvailable: true },

      // High-protein items
      { itemName: "Egg Bhurji", description: "Scrambled eggs with spices", dietType: "high-protein", price: 80, category: "breakfast", calories: 220, icon: "🥚", isAvailable: true },
      { itemName: "Chicken Stew", description: "Low-fat protein-rich chicken broth", dietType: "high-protein", price: 120, category: "lunch", calories: 310, icon: "🍗", isAvailable: true },
      { itemName: "Sprouts Salad", description: "Mixed bean sprouts with lemon", dietType: "high-protein", price: 55, category: "snack", calories: 130, icon: "🌱", isAvailable: true },
    ]);

    console.log(`🍽️  Seeded ${menuItems.length} menu items`);
    console.log("\n✅ Database seeded successfully!\n");
    console.log("📋 Test Credentials:");
    console.log("  Admin:   admin@hospital.com / admin123");
    console.log("  Kitchen: kitchen@hospital.com / kitchen123");
    console.log("  Patient: patient@hospital.com / patient123\n");

    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding error:", error.message);
    process.exit(1);
  }
};

seedData();
