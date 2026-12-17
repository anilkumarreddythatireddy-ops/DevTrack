
// Import required modules
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


// ==========================================
// DUMMY PASSWORD HASH
// Code0 security recommendation
// ==========================================

const DUMMY_PASSWORD_HASH = bcrypt.hashSync(
    "DevTrackDummyPasswordForTiming",
    12
);


// ==========================================
// GENERATE JWT TOKEN
// ==========================================

const generateToken = (userId) => {
    return jwt.sign(
        {
            sub: userId.toString()
        },
        process.env.JWT_SECRET,
        {
            algorithm: "HS256",
            expiresIn: "1h",
            issuer: "devtrack-api",
            audience: "devtrack-client"
        }
    );
};


// ==========================================
// SAFE USER RESPONSE
// ==========================================

const publicUser = (user) => ({
    id: user._id.toString(),
    name: user.name,
    email: user.email
});


// ==========================================
// EMAIL VALIDATION
// ==========================================

const validEmail = (email) => {
    return (
        typeof email === "string" &&
        email.length <= 254 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    );
};


// ==========================================
// REGISTER USER
// POST /api/auth/register
// ==========================================

const registerUser = async (req, res, next) => {
    try {
        const { name, email, password } = req.body || {};

        // Validate required fields
        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required"
            });
        }

        // Normalize user inputs
        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();

        // Validate name
        if (
            cleanName.length < 2 ||
            cleanName.length > 80
        ) {
            return res.status(400).json({
                success: false,
                message: "Name must contain 2 to 80 characters"
            });
        }

        // Validate email
        if (!validEmail(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email address"
            });
        }

        // Validate password
        if (
            password.length < 12 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Password must contain at least 12 characters and at most 72 UTF-8 bytes"
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({
            email: cleanEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered"
            });
        }

        // Hash password using bcrypt
        const passwordHash = await bcrypt.hash(
            password,
            12
        );

        // Create user in MongoDB
        const user = await User.create({
            name: cleanName,
            email: cleanEmail,
            passwordHash
        });

        // Generate JWT token
        const token = generateToken(user._id);

        // Return registration response
        return res.status(201).json({
            success: true,
            message: "Registration successful",
            token,
            user: publicUser(user)
        });

    } catch (error) {

        // Handle duplicate email race conditions
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered"
            });
        }

        // Forward other errors
        next(error);
    }
};


// ==========================================
// LOGIN USER
// POST /api/auth/login
// ==========================================

const loginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body || {};

        // Validate required fields
        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // Normalize email
        const cleanEmail = email.trim().toLowerCase();

        // Validate input
        if (
            !validEmail(cleanEmail) ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid login input"
            });
        }

        // Find user and explicitly select password hash
        const user = await User.findOne({
            email: cleanEmail
        }).select("+passwordHash");

        // ======================================
        // CODE0 SECURITY IMPROVEMENT
        // Reduce account enumeration through timing
        // ======================================

        const hashToCompare = user
            ? user.passwordHash
            : DUMMY_PASSWORD_HASH;

        // Perform bcrypt comparison in both cases
        const isMatch = await bcrypt.compare(
            password,
            hashToCompare
        );

        // Same response for both invalid cases
        if (!user || !isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Generate JWT token
        const token = generateToken(user._id);

        // Return successful login response
        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: publicUser(user)
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// GET USER PROFILE
// GET /api/auth/profile
// ==========================================

const getProfile = (req, res) => {
    return res.status(200).json({
        success: true,
        user: publicUser(req.user)
    });
};


// ==========================================
// EXPORT CONTROLLER FUNCTIONS
// ==========================================

module.exports = {
    registerUser,
    loginUser,
    getProfile
};
