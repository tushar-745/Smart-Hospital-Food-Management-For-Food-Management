// models/Patient.js - Patient (User) database model
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const patientSchema = new mongoose.Schema(
  {
    // Patient's full name
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    // Patient's email (used for login)
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    // Hashed password
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
    },
    // Patient's age
    age: {
      type: Number,
      min: [0, "Age cannot be negative"],
      max: [150, "Please enter a valid age"],
    },
    // Patient's disease/condition
    disease: {
      type: String,
      trim: true,
      default: "General",
    },
    // Diet type assigned by admin - determines which menu items are shown
    dietType: {
      type: String,
      enum: ["normal", "diabetic", "liquid", "low-sodium", "vegetarian", "high-protein"],
      default: "normal",
    },
    // User role for access control
    role: {
      type: String,
      enum: ["patient", "admin", "kitchen"],
      default: "patient",
    },
    // Ward/Room number for delivery
    wardNumber: {
      type: String,
      trim: true,
    },
    // Is the patient currently admitted?
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt fields automatically
  }
);

// Hash password before saving to database
patientSchema.pre("save", async function (next) {
  // Only hash if the password field was modified
  if (!this.isModified("password")) return next();

  // Generate salt and hash the password
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method to compare entered password with stored hashed password
patientSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("Patient", patientSchema);
