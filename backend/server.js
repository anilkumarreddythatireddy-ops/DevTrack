
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");

dotenv.config();

const connectDB = require("./config/db");
const User = require("./models/User");
const authRoutes = require("./routes/authRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Validate frontend origin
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

// Configure and start server
const startServer = async () => {
    try {
        const clientOrigin = getClientOrigin();

        // Require a generated 32-byte hexadecimal JWT secret
        if (
            !/^[a-fA-F0-9]{64}$/.test(
                process.env.JWT_SECRET || ""
            )
        ) {
            throw new Error(
                "JWT_SECRET must be a generated 64-character hexadecimal value"
            );
        }

        app.disable("x-powered-by");

        // Middleware
        app.use(cors({
            origin: clientOrigin
        }));

        app.use(express.json({
            limit: "100kb"
        }));

        // Home route
        app.get("/", (req, res) => {
            res.send("DevTrack API is running");
        });

        // Health endpoint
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

        // Prevent caching of authentication responses
        app.use("/api/auth", (req, res, next) => {
            res.set("Cache-Control", "no-store");
            next();
        });

        // Authentication routes
        app.use("/api/auth", authRoutes);

        // Future project routes will be added here

        // API 404 handler
        app.use("/api", (req, res) => {
            res.status(404).json({
                success: false,
                message: "API route not found"
            });
        });

        // Centralized error handler
        app.use((err, req, res, next) => {
            if (res.headersSent) {
                return next(err);
            }

            if (err.type === "entity.parse.failed") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid JSON request"
                });
            }

            if (err.name === "ValidationError") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid input data"
                });
            }

            const status = err.status || err.statusCode;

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

            console.error(
                "Server error:",
                err.name || "Unknown error"
            );

            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        });

        // Connect to MongoDB
        await connectDB();

        // Ensure user indexes are initialized
        await User.init();

        // Start Express server
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log(`Allowed frontend: ${clientOrigin}`);
            console.log("Authentication API is ready");
        });

    } catch (error) {
        console.error("Startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
