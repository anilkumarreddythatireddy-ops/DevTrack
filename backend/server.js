
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");
const connectDB = require("./config/db");

dotenv.config();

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

        // Middleware
        app.use(cors({
            origin: clientOrigin
        }));

        app.use(express.json());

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

        // Future API routes will be added here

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

            console.error("Server error:", err.message);

            res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        });

        // Connect MongoDB before starting server
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log(`Allowed frontend: ${clientOrigin}`);
        });

    } catch (error) {
        console.error("Startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
