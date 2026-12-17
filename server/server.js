import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import helmet from "helmet";
import dns from "dns";

// Import routes
import userRoutes from "./routes/users.js";
import servicesRoutes from "./routes/services.js";
import bookingsRoutes from "./routes/bookings.js";
import razorpayRoutes from "./routes/razorpay.js";
import authRoutes from "./routes/auth.js";

import AdminServices from "./routes/AdminServices.js";
import adminDashboardRoutes from "./routes/AdminDashboard.js";
import adminServicesRouter from "./routes/AdminServicesRouter.js";
import adminBookingsRoutes from "./routes/AdminBookings.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();

// Security middleware
app.use(
    helmet({
        crossOriginResourcePolicy: { policy: "cross-origin" },
    })
);

// Build allowed CORS origins from FRONTEND_URL (and legacy CLIENT_URL) + local dev defaults
const configuredOrigins = (process.env.FRONTEND_URL || process.env.CLIENT_URL || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

const defaultDevOrigins =
    process.env.NODE_ENV === "production"
        ? []
        : [
              "http://localhost:5173",
              "http://127.0.0.1:5173",
              "http://localhost:5174",
              "http://127.0.0.1:5174",
              "http://localhost:4173",
          ];

const allowedOrigins = Array.from(new Set([...configuredOrigins, ...defaultDevOrigins]));

app.use(
    cors({
        origin: (origin, callback) => {
            // Allow non-browser clients (curl/healthchecks) or explicitly allowed origins
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(new Error(`CORS blocked for origin: ${origin}`));
        },
        credentials: true,
    })
);

app.use(express.json());
app.use(cookieParser());

// Serve static assets
app.use("/assets", express.static(path.join(__dirname, "public/assets")));

// Healthcheck endpoint
app.get("/api/health", (req, res) => {
    res.json({
        status: "ok",
        service: "Mahawar Home Services API",
        city: "Kota, Rajasthan",
    });
});

// Public & Customer Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/services", servicesRoutes);
app.use("/api/bookings", bookingsRoutes);
app.use("/api/razorpay", razorpayRoutes);

// Admin Routes
app.use("/api/admin/services", AdminServices);
app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use("/api/admin/servicedetails", adminServicesRouter);
app.use("/api/admin/bookings", adminBookingsRoutes);

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Server error",
    });
});

const PORT = process.env.PORT || 5000;
const MONGO_URI =
    process.env.MONGO_URI ||
    process.env.MONGODB_URI ||
    "mongodb://localhost:27017/mahawar_home_services";

if (MONGO_URI.startsWith("mongodb+srv://")) {
    try {
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
    } catch {
        // Ignore if environment manages DNS
    }
}

mongoose
    .connect(MONGO_URI)
    .then(() => {
        console.log("Connected to MongoDB");
        app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
    })
    .catch((err) => {
        console.error("Failed to connect to MongoDB", err);
    });
