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

// ✅ CORS Configuration for Vercel Deployment
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",")
      .map((origin) => origin.trim())
      .filter(Boolean)
  : [];

// ✅ Helper function to check wildcard domains
const isOriginAllowed = (origin, allowedOrigins, allowedDomains) => {
  // Check exact matches in allowedOrigins
  if (allowedOrigins.includes(origin)) return true;
  if (allowedOrigins.includes("*")) return true;

  // Check wildcard patterns in allowedDomains
  return allowedDomains.some((domain) => {
    if (domain === "*") return true;
    if (domain === origin) return true;

    // Handle wildcard domains like "*.vercel.app"
    if (domain.startsWith("*.")) {
      const suffix = domain.substring(1); // Remove the *
      return origin.endsWith(suffix);
    }

    // Handle partial matches
    return origin.includes(domain.replace("*.", ""));
  });
};

const allowedDomains = [
  "localhost",
  "localhost:3000",
  "localhost:5173",
  "127.0.0.1",
  "salon-devfero.vercel.app",
  "*.vercel.app",
];

const corsOptions = {
  origin: (origin, callback) => {
    // Allow server-to-server calls (no origin)
    if (!origin) {
      return callback(null, true);
    }

    // Check if origin is allowed
    if (isOriginAllowed(origin, allowedOrigins, allowedDomains)) {
      return callback(null, true);
    }

    // Allow if no specific origins configured (development mode)
    if (allowedOrigins.length === 0) {
      return callback(null, true);
    }

    console.warn(`CORS blocked origin: ${origin}`);
    return callback(new Error("CORS not allowed"), false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  exposedHeaders: ["Authorization"],
  maxAge: 86400, // 24 hours
};

// ✅ FIX 3: Middleware order - CORS sabse pehle
app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

// ✅ Increase payload size limits for file uploads
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// ✅ DB connection verify middleware - VERCEL के लिए जरूरी
app.use(async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      await connectDB();
    }
  } catch (err) {
    console.error("DB connection error:", err.message);
    // Routes अभी भी काम करेंगे, बस DB requests fail होंगे
  }
  next();
});

// ✅ Routes - सब routes immediately register करो (Vercel के लिए जरूरी)
app.use("/api/inventory", inventoryRoutes);
app.use("/api/salon-inventory", salonInventoryRoutes);
app.use("/api/product-sales", productSalesRoutes);

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Inventory Service is running healthy",
    timestamp: new Date().toISOString(),
    dbStatus:
      mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Inventory Service for Salon Microservices Architecture",
    version: "1.0.0",
  });
});

// ✅ Error handler with proper CORS error handling
app.use((err, req, res, next) => {
  // Handle CORS errors
  if (err.message === "CORS not allowed" || err.message.includes("CORS")) {
    return res.status(403).json({
      success: false,
      message: "CORS: Origin not allowed",
      origin: req.get("origin"),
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

// ✅ Initialize DB in background (don't wait for it)
(async () => {
  try {
    await connectDB();
    console.log("Database connected successfully");

    // Initialize with error handling
    try {
      await salonInventoryService.initializeDefaultItems();
    } catch (err) {
      console.error("Warning - Error initializing default items:", err.message);
    }
  } catch (err) {
    console.error("Background DB connection failed:", err.message);
  }
})();

// ✅ Local development के लिए ही listen करो
if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => {
    console.log(`Inventory Service running on port ${PORT}`);
  });
}

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
});

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection:", reason);
});

export default app;
