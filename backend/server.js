const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");
dotenv.config();
const connectDB = require("./config/db");
const User = require("./models/User");
const Project = require("./models/Project");
const Task = require("./models/Task");
const Bug = require("./models/Bug");
const authRoutes = require("./routes/authRoutes");
const projectRoutes = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");
const bugRoutes = require("./routes/bugRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const app = express();
const PORT = process.env.PORT || 5000;

function getClientOrigin() {
    const value = process.env.CLIENT_URL?.trim();
    if (!value) {
        if (process.env.NODE_ENV === "production") throw new Error("CLIENT_URL is required in production");
        return "http://localhost:5173";
    }
    try {
        const url = new URL(value);
        if (!["http:", "https:"].includes(url.protocol) || url.pathname !== "/" || url.search || url.hash || url.username || url.password) throw new Error("Invalid origin");
        return url.origin;
    } catch { throw new Error("CLIENT_URL must be a valid HTTP or HTTPS origin"); }
}

async function startServer() {
    try {
        const clientOrigin = getClientOrigin();
        if (!/^[a-fA-F0-9]{64}$/.test(process.env.JWT_SECRET || "")) throw new Error("JWT_SECRET must be a generated 64-character hexadecimal value");
        app.disable("x-powered-by");
        app.use(cors({ origin: clientOrigin }));
        app.use(["/api/auth", "/api/projects", "/api/tasks", "/api/bugs", "/api/dashboard"], (req, res, next) => {
            res.set("Cache-Control", "no-store");
            next();
        });
        app.use(express.json({ limit: "100kb" }));
        app.get("/", (req, res) => res.send("DevTrack API is running"));
        app.get("/api/health", (req, res) => {
            const healthy = mongoose.connection.readyState === 1;
            res.status(healthy ? 200 : 503).json({ success: healthy, message: healthy ? "DevTrack API is healthy" : "Service unavailable" });
        });
        // Register all routes BEFORE 404 and error middleware.
        app.use("/api/auth", authRoutes);
        app.use("/api/projects", projectRoutes);
        app.use("/api/tasks", taskRoutes);
        app.use("/api/bugs", bugRoutes);
        app.use("/api/dashboard", dashboardRoutes);
        app.use("/api", (req, res) => res.status(404).json({ success: false, message: "API route not found" }));
        app.use((err, req, res, next) => {
            if (res.headersSent) return next(err);
            if (err.type === "entity.parse.failed") return res.status(400).json({ success: false, message: "Invalid JSON request" });
            if (err.name === "ValidationError") return res.status(400).json({ success: false, message: "Invalid input data" });
            if (err.name === "CastError") return res.status(400).json({ success: false, message: "Invalid data format" });
            if (err.code === 11000) return res.status(409).json({ success: false, message: "Duplicate resource" });
            const status = err.status || err.statusCode;
            if (Number.isInteger(status) && status >= 400 && status < 500) return res.status(status).json({ success: false, message: "Invalid request" });
            console.error("Server error:", err.name || "Unknown error");
            return res.status(500).json({ success: false, message: "Internal server error" });
        });
        await connectDB();
        await User.init();
        await Project.init();
        await Task.init();
        await Bug.init();
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log(`Allowed frontend: ${clientOrigin}`);
            console.log("Authentication API is ready");
            console.log("Project Management API is ready");
            console.log("Task Management API is ready");
            console.log("Bug Management API is ready");
            console.log("Dashboard API is ready");
        });
    } catch (error) {
        console.error("Startup failed:", error.message);
        process.exit(1);
    }
}
startServer();
