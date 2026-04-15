import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import inventoryRoutes from "./routes/inventoryRoutes.js";
import salonInventoryRoutes from "./routes/salonInventoryRoutes.js";
import productSalesRoutes from "./routes/productSalesRoutes.js";
import inventoryService from "./services/inventoryService.js";
import salonInventoryService from "./services/salonInventoryService.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4006;

// ✅ FIX 1: CORS pehle lagao, DB se pehle
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",")
      .map((origin) => origin.trim())
      .filter(Boolean)
  : [];

const corsOptions = {
  origin: (origin, callback) => {
    // Allow server-to-server calls (no origin) OR if no origins configured
    if (!origin || allowedOrigins.length === 0) {
      return callback(null, true);
    }
    if (allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    // ✅ FIX 2: CORS error ko 403 se handle karo, 500 nahi
    return callback(null, false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  exposedHeaders: ["Authorization"],
};

// ✅ FIX 3: Middleware order sahi karo - CORS sabse pehle
app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ FIX 4: DB connection aur initialization async properly handle karo
const startServer = async () => {
  try {
    await connectDB();
    console.log("Database connected successfully");

    // ✅ FIX 5: Initialization fail hone se server band na ho
    try {
      await salonInventoryService.initializeDefaultItems();
    } catch (err) {
      console.error("Warning - Error initializing default items:", err.message);
      // Server chalte rehna chahiye, crash nahi hona chahiye
    }

    // ✅ DB connection verify middleware
    app.use(async (req, res, next) => {
      if (mongoose.connection.readyState !== 1) {
        try {
          await connectDB();
        } catch (err) {
          return res.status(503).json({
            success: false,
            message: "Database unavailable, try again",
          });
        }
      }
      next();
    });

    // Routes
    app.use("/api/inventory", inventoryRoutes);
    app.use("/api/salon-inventory", salonInventoryRoutes);
    app.use("/api/product-sales", productSalesRoutes);

    app.get("/health", (req, res) => {
      res.status(200).json({
        success: true,
        message: "Inventory Service is running healthy",
        timestamp: new Date().toISOString(),
      });
    });

    app.get("/", (req, res) => {
      res.json({
        success: true,
        message: "Inventory Service for Salon Microservices Architecture",
        version: "1.0.0",
      });
    });

    // ✅ Error handler
    app.use((err, req, res, next) => {
      if (err.message === "Not allowed by CORS") {
        return res.status(403).json({
          success: false,
          message: "CORS: Origin not allowed",
        });
      }

      console.error("Error:", err.message);

      if (err.name === "ValidationError") {
        return res.status(400).json({
          success: false,
          message: "Validation Error",
          errors: Object.values(err.errors).map((e) => e.message),
        });
      }

      if (err.name === "CastError") {
        return res.status(400).json({
          success: false,
          message: "Invalid ID format",
        });
      }

      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    });

    // 404 handler
    app.use("*", (req, res) => {
      res.status(404).json({ success: false, message: "Route not found" });
    });

    app.listen(PORT, () => {
      console.log(`Inventory Service running on port ${PORT}`);
    });
  } catch (err) {
    // ✅ FIX 7: DB fail ho toh clearly log karo
    console.error("FATAL: Could not start server:", err.message);
    process.exit(1);
  }
};

startServer();

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
});

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection:", reason);
});

export default app;
