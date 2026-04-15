import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import inventoryRoutes from "./routes/inventoryRoutes.js";
import salonInventoryRoutes from "./routes/salonInventoryRoutes.js";
import productSalesRoutes from "./routes/productSalesRoutes.js";
import inventoryService from "./services/inventoryService.js";
import salonInventoryService from "./services/salonInventoryService.js";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 4006;

// Connect to MongoDB
connectDB();

// Initialize salon inventory with default items
salonInventoryService.initializeDefaultItems().catch((err) => {
  console.error("Error initializing default items:", err.message);
});

// Middleware
// Configure CORS to allow frontend origin(s) via env `CORS_ORIGIN`
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",")
      .map((origin) => origin.trim())
      .filter(Boolean)
  : null;

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || !allowedOrigins) {
      return callback(null, true);
    }
    if (allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  exposedHeaders: ["Authorization"],
};
app.use(cors(corsOptions));
// Enable preflight responses
app.options("*", cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/inventory", inventoryRoutes);
app.use("/api/salon-inventory", salonInventoryRoutes);
app.use("/api/product-sales", productSalesRoutes);

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Inventory Service is running healthy",
    timestamp: new Date().toISOString(),
  });
});

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Inventory Service for Salon Microservices Architecture",
    version: "1.0.0",
    endpoints: {
      health: "/health",
      inventory: "/api/inventory",
      salonInventory: "/api/salon-inventory",
      docs: "Coming soon...",
    },
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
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
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Inventory Service running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

export default app;

// Global error handlers to prevent process exit
process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection:", reason);
});
