// middleware/auth.js - JWT authentication and role-based authorization middleware
const jwt = require("jsonwebtoken");
const Patient = require("../models/Patient");

// ─── Protect Route (Verify JWT Token) ────────────────────────────────────────
const protect = async (req, res, next) => {
  let token;

  // Check if Authorization header contains a Bearer token
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      // Extract token from "Bearer <token>"
      token = req.headers.authorization.split(" ")[1];

      // Verify token with our JWT secret
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Attach the user to the request object (excluding password)
      req.user = await Patient.findById(decoded.id).select("-password");

      if (!req.user) {
        return res.status(401).json({ message: "User not found" });
      }

      next(); // Proceed to the next middleware/route handler
    } catch (error) {
      console.error("Token verification failed:", error.message);
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  }

  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token provided" });
  }
};

// ─── Authorize Roles ──────────────────────────────────────────────────────────
// Usage: authorize("admin") or authorize("admin", "kitchen")
const authorize = (...roles) => {
  return (req, res, next) => {
    // Check if logged-in user's role is in the allowed roles list
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Role '${req.user.role}' is not authorized for this action.`,
      });
    }
    next();
  };
};

// ─── Generate JWT Token ───────────────────────────────────────────────────────
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "7d", // Token expires in 7 days
  });
};

module.exports = { protect, authorize, generateToken };
