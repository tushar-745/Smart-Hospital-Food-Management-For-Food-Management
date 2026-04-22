// src/data/menuData.js

// Import Background & Logo (for reference if needed elsewhere)
import bg from "../assets/bg.png";
import logo from "../assets/logo.jpg";

// Food Image Imports
import paneerBhurji   from "../assets/paneer-bhurji.png";
import fishCurry      from "../assets/fish-curry.png";
import eggCurry       from "../assets/egg-curry.png";
import grilledChicken from "../assets/grilled-chicken.png";
import khichdi        from "../assets/khichdi.png";
import roti           from "../assets/roti.png";
import besanChilla    from "../assets/besan-chilla.png";
import rice           from "../assets/rice.png";
import breadOmelette  from "../assets/bread-omelette.png";
import tunaSalad      from "../assets/high-protein-tuna-&-chickpea-salad-sandwich.png";
import oatmeal        from "../assets/oatmeal-with-milk.png";
import paneerSandwich from "../assets/paneer-sandwich.png";
import pbSandwich     from "../assets/peanut-butter-sandwich.png";
import moongSalad     from "../assets/sprouts-moong-salad.png";
import vegBiryani     from "../assets/veg-biryani.png"; // Added missing import

export const menuItems = [
  // ── LUNCH ──────────────────────────────────────────────────────────────────
  {
    id: 1,
    name: "Paneer Bhurji",
    dietTypes: ["high-protein", "vegetarian"],
    category: "lunch",
    image: paneerBhurji,
    calories: 280,
    description: "Protein-rich scrambled cottage cheese with spices",
  },
  {
    id: 2,
    name: "Fish Curry",
    dietTypes: ["high-protein", "low-sodium"],
    category: "lunch",
    image: fishCurry,
    calories: 320,
    description: "Light fish curry with minimal oil and sodium",
  },
  {
    id: 3,
    name: "Egg Curry",
    dietTypes: ["high-protein", "normal"],
    category: "lunch",
    image: eggCurry,
    calories: 260,
    description: "Boiled eggs in a light tomato-based curry",
  },
  {
    id: 4,
    name: "Grilled Chicken",
    dietTypes: ["high-protein", "diabetic", "low-sodium"],
    category: "lunch",
    image: grilledChicken,
    calories: 220,
    description: "Skinless grilled chicken breast, low fat and high protein",
  },
  {
    id: 5,
    name: "Khichdi",
    dietTypes: ["normal", "diabetic", "liquid", "low-sodium"],
    category: "lunch",
    image: khichdi,
    calories: 180,
    description: "Soft rice and lentil porridge, easy to digest",
  },
  {
    id: 7,
    name: "Steamed Rice",
    dietTypes: ["normal", "liquid", "low-sodium"],
    category: "lunch",
    image: rice,
    calories: 150,
    description: "Plain steamed rice, light and easy on the stomach",
  },
  {
    id: 16,
    name: "Tuna & Chickpea Salad Sandwich",
    dietTypes: ["high-protein", "low-sodium"],
    category: "lunch",
    image: tunaSalad,
    calories: 350,
    description: "Nutrient-dense tuna and chickpea filling on whole grain",
  },

  // ── BREAKFAST ──────────────────────────────────────────────────────────────
  {
    id: 12,
    name: "Khichdi (Breakfast)",
    dietTypes: ["liquid", "low-sodium", "diabetic"],
    category: "breakfast",
    image: khichdi,
    calories: 160,
    description: "Soft morning khichdi for sensitive stomachs",
  },
  {
    id: 13,
    name: "Roti (Breakfast)",
    dietTypes: ["normal", "vegetarian", "diabetic"],
    category: "breakfast",
    image: roti,
    calories: 110,
    description: "Plain whole wheat roti for a light hospital breakfast",
  },
  {
    id: 14,
    name: "Besan Chilla",
    dietTypes: ["high-protein", "vegetarian"],
    category: "breakfast",
    image: besanChilla,
    calories: 280,
    description: "Protein-rich savory gram flour pancake",
  },
  {
    id: 15,
    name: "Bread Omelette",
    dietTypes: ["high-protein", "normal"],
    category: "breakfast",
    image: breadOmelette,
    calories: 310,
    description: "Classic toasted bread with a fluffy spiced omelette",
  },
  {
    id: 17,
    name: "Oatmeal with Milk",
    dietTypes: ["normal", "diabetic", "vegetarian"],
    category: "breakfast",
    image: oatmeal,
    calories: 220,
    description: "Heart-healthy oats simmered in low-fat milk",
  },
  {
    id: 18,
    name: "Paneer Sandwich",
    dietTypes: ["high-protein", "vegetarian"],
    category: "breakfast",
    image: paneerSandwich,
    calories: 290,
    description: "Grilled sandwich stuffed with spiced cottage cheese",
  },
  {
    id: 19,
    name: "Peanut Butter Sandwich",
    dietTypes: ["high-protein", "vegetarian", "normal"],
    category: "breakfast",
    image: pbSandwich,
    calories: 320,
    description: "Whole wheat bread with creamy peanut butter",
  },
  {
    id: 20,
    name: "Sprouts Moong Salad",
    dietTypes: ["high-protein", "vegetarian", "diabetic", "low-sodium"],
    category: "breakfast",
    image: moongSalad,
    calories: 140,
    description: "Freshly sprouted moong beans with light seasoning",
  },

  // ── DINNER ─────────────────────────────────────────────────────────────────
  {
    id: 6,
    name: "Roti & Sabzi",
    dietTypes: ["normal", "diabetic", "vegetarian", "high-protein"],
    category: "dinner",
    image: roti,
    calories: 120,
    description: "Whole wheat flatbread, a balanced dinner staple",
  },
  {
    id: 8,
    name: "Khichdi (Dinner)",
    dietTypes: ["diabetic", "liquid", "low-sodium", "normal"],
    category: "dinner",
    image: khichdi,
    calories: 175,
    description: "Soft khichdi, ideal for a light hospital dinner",
  },
  {
    id: 9,
    name: "Grilled Chicken (Dinner)",
    dietTypes: ["high-protein", "diabetic"],
    category: "dinner",
    image: grilledChicken,
    calories: 210,
    description: "Grilled chicken, low carb and protein-rich for dinner",
  },
  {
    id: 10,
    name: "Paneer Bhurji (Dinner)",
    dietTypes: ["vegetarian", "high-protein"],
    category: "dinner",
    image: paneerBhurji,
    calories: 270,
    description: "Spiced cottage cheese scramble for a filling dinner",
  },
  {
    id: 11,
    name: "Veg Biryani",
    dietTypes: ["normal", "vegetarian"],
    category: "dinner",
    image: vegBiryani,
    calories: 320,
    description: "Flavorful vegetable biryani with aromatic spices",
  },
];

export const dietConfig = {
  "normal":       { label: "Normal",       color: "#3182ce", bg: "#ebf8ff", border: "#90cdf4" },
  "diabetic":     { label: "Diabetic",     color: "#d69e2e", bg: "#fefcbf", border: "#f6e05e" },
  "liquid":       { label: "Liquid",       color: "#319795", bg: "#e6fffa", border: "#81e6d9" },
  "low-sodium":   { label: "Low-Sodium",   color: "#805ad5", bg: "#faf5ff", border: "#d6bcfa" },
  "vegetarian":   { label: "Vegetarian",   color: "#38a169", bg: "#f0fff4", border: "#9ae6b4" },
  "high-protein": { label: "High-Protein", color: "#c05621", bg: "#fffaf0", border: "#fbd38d" },
};