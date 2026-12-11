const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const weatherRoutes = require("./routes/weatherRoutes");
const rateLimiter = require("./middleware/rateLimiter");
const redisClient = require("./config/redis"); // 1. Tambahkan impor redisClient

const app = express();

app.set("trust proxy", 1);
app.use(helmet());
app.use(
    cors({
        origin: "*",
        methods: ["GET"],
    }),
);
app.use(express.json());
app.use(rateLimiter);

// Route GET / (Health Check Utama)
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Weather API is running",
    });
});

// 2. Tambahkan route GET /health tepat di bawah route GET /
app.get("/health", async (req, res) => {
    try {
        // Cek koneksi Redis dengan perintah PING
        const redisPing = await redisClient.ping();

        res.status(200).json({
            status: "UP",
            message: "Server dan Redis berjalan normal",
            redis: redisPing === "PONG" ? "Connected" : "Disconnected",
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        // Jika Redis mati atau error, kembalikan status 503 (Service Unavailable)
        res.status(503).json({
            status: "DOWN",
            message: "Gagal terhubung ke Redis",
            error: error.message,
        });
    }
});

app.use("/weather", weatherRoutes);

module.exports = app;
