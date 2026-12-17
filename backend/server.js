
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");

// Load environment variables
dotenv.config();

// Import database connection
const connectDB = require("./config/db");

// Import models
const User = require("./models/User");
const Project = require("./models/Project");

// Import routes
const authRoutes = require("./routes/authRoutes");
const projectRoutes = require("./routes/projectRoutes");

const app = express();

const PORT = process.env.PORT || 5000;


// ==========================================
// VALIDATE FRONTEND ORIGIN
// ==========================================

const getClientOrigin = () => {
    const clientUrl = process.env.CLIENT_URL?.trim();

    if (!clientUrl) {
        if (process.env.NODE_ENV === "production") {
            throw new Error(
                "CLIENT_URL is required in production"
            );
        }

        return "http://localhost:5173";
    }

    try {
        const url = new URL(clientUrl);

        if (
            !["http:", "https:"].includes(url.protocol) ||
            url.pathname !== "/" ||
            url.search ||
            url.hash ||
            url.username ||
            url.password
        ) {
            throw new Error("Invalid origin");
        }

        return url.origin;

    } catch {
        throw new Error(
            "CLIENT_URL must be a valid HTTP or HTTPS origin"
        );
    }
};


// ==========================================
// START APPLICATION
// ==========================================

const startServer = async () => {
    try {
        const clientOrigin = getClientOrigin();

        // Validate JWT configuration
        if (
            !/^[a-fA-F0-9]{64}$/.test(
                process.env.JWT_SECRET || ""
            )
        ) {
            throw new Error(
                "JWT_SECRET must be a generated 64-character hexadecimal value"
            );
        }

        // Disable Express identification header
        app.disable("x-powered-by");

        // Configure CORS
        app.use(cors({
            origin: clientOrigin
        }));

        // Parse JSON request bodies
        app.use(express.json({
            limit: "100kb"
        }));


        // ==================================
        // HOME ROUTE
        // ==================================

        app.get("/", (req, res) => {
            res.send("DevTrack API is running");
        });


        // ==================================
        // HEALTH CHECK
        // ==================================

        app.get("/api/health", (req, res) => {
            const healthy =
                mongoose.connection.readyState === 1;

            res.status(healthy ? 200 : 503).json({
                success: healthy,
                message: healthy
                    ? "DevTrack API is healthy"
                    : "Service unavailable"
            });
        });


        // ==================================
        // PREVENT PRIVATE RESPONSE CACHING
        // ==================================

        app.use(
            ["/api/auth", "/api/projects"],
            (req, res, next) => {
                res.set("Cache-Control", "no-store");
                next();
            }
        );


        // ==================================
        // PHASE 2 AUTHENTICATION ROUTES
        // ==================================

        app.use("/api/auth", authRoutes);


        // ==================================
        // PHASE 3 PROJECT ROUTES
        // ==================================

        app.use("/api/projects", projectRoutes);


        // Future Phase 4 routes
        // app.use("/api/tasks", taskRoutes);
        // app.use("/api/bugs", bugRoutes);


        // ==================================
        // API 404 ERROR HANDLER
        // ==================================

        app.use("/api", (req, res) => {
            res.status(404).json({
                success: false,
                message: "API route not found"
            });
        });


        // ==================================
        // CENTRALIZED ERROR HANDLER
        // ==================================

        app.use((err, req, res, next) => {
            if (res.headersSent) {
                return next(err);
            }

            // Invalid JSON
            if (err.type === "entity.parse.failed") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid JSON request"
                });
            }

            // Mongoose validation errors
            if (err.name === "ValidationError") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid input data"
                });
            }

            // Mongoose casting errors
            if (err.name === "CastError") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid data format"
                });
            }

            // Duplicate-key errors
            if (err.code === 11000) {
                return res.status(409).json({
                    success: false,
                    message: "Duplicate resource"
                });
            }

            const status =
                err.status || err.statusCode;

            if (
                Number.isInteger(status) &&
                status >= 400 &&
                status < 500
            ) {
                return res.status(status).json({
                    success: false,
                    message: "Invalid request"
                });
            }

            // Do not expose internal error details
            console.error(
                "Server error:",
                err.name || "Unknown error"
            );

            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        });


        // ==================================
        // CONNECT DATABASE
        // ==================================

        await connectDB();

        // Initialize model indexes
        await User.init();
        await Project.init();


        // ==================================
        // START EXPRESS SERVER
        // ==================================

        app.listen(PORT, () => {
            console.log(
                `Server running on port ${PORT}`
            );

            console.log(
                `Allowed frontend: ${clientOrigin}`
            );

            console.log(
                "Authentication API is ready"
            );

            console.log(
                "Project Management API is ready"
            );
        });

    } catch (error) {
        console.error(
            "Startup failed:",
            error.message
        );

        process.exit(1);
    }
};

startServer();
