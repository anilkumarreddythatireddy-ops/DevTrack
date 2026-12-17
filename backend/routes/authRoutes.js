
const express = require("express");
const { rateLimit } = require("express-rate-limit");

const {
    registerUser,
    loginUser,
    getProfile
} = require("../controllers/authController");

const {
    protect
} = require("../middleware/authMiddleware");

const router = express.Router();

// Limit repeated registration and login attempts
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many authentication attempts. Try again later."
    }
});

// Public routes
router.post("/register", authLimiter, registerUser);
router.post("/login", authLimiter, loginUser);

// Protected route
router.get("/profile", protect, getProfile);

module.exports = router;
