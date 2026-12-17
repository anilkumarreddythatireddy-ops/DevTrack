
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");
const connectDB = require("./config/db");

dotenv.config();

const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL
        || "http://localhost:5173"
}));

app.use(express.json());

app.get("/", (req, res) => {
    res.send("DevTrack API is running");
});

app.get("/api/health", (req, res) => {
    const connected = mongoose.connection.readyState === 1;

    res.status(connected ? 200 : 503).json({
        success: connected,
        message: "DevTrack Backend",
        database: connected ? "Connected" : "Disconnected"
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
