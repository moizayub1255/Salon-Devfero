const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const dotenv = require("dotenv");

// Load env vars
dotenv.config();

// Initialize Cloudinary
require("./config/cloudinary");

// Import routes
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const leaveRoutes = require("./routes/leaveRoutes");
const settingsRoutes = require("./routes/settingsRoutes");

// Import database connection
const connectDB = require("./config/db");

// Initialize express app
const app = express();

// Connect to database
connectDB();

// Middleware
app.use(helmet());

// ✅ Helper function to check wildcard domains
const isOriginAllowed = (origin, allowedOrigins, allowedDomains) => {
  if (allowedOrigins.includes(origin)) return true;
  if (allowedOrigins.includes("*")) return true;

  return allowedDomains.some((domain) => {
    if (domain === "*") return true;
    if (domain === origin) return true;
    if (domain.startsWith("*.")) {
      const suffix = domain.substring(1);
      return origin.endsWith(suffix);
    }
    return origin.includes(domain.replace("*.", ""));
  });
};

// ✅ CORS Configuration for Vercel Deployment
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",")
      .map((origin) => origin.trim())
      .filter(Boolean)
  : [];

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
    if (!origin) {
      return callback(null, true);
    }
    if (isOriginAllowed(origin, allowedOrigins, allowedDomains)) {
      return callback(null, true);
    }
    if (allowedOrigins.length === 0) {
      return callback(null, true);
    }
    console.warn(`CORS blocked origin: ${origin}`);
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  // Allow PATCH for role updates and other partial updates from frontend
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  exposedHeaders: ["Authorization"],
  maxAge: 86400,
};
app.use(cors(corsOptions));
// Enable preflight responses
app.options("*", cors(corsOptions));
app.use(morgan("combined"));
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/leave-requests", leaveRoutes);
app.use("/api/settings", settingsRoutes);

// Health check route
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "User Service is running smoothly",
    timestamp: new Date().toISOString(),
  });
});

// Handle undefined routes
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Error:", err.stack);

  res.status(500).json({
    success: false,
    message: "Something went wrong!",
    error: process.env.NODE_ENV === "production" ? {} : err.stack,
  });
});

const PORT = process.env.PORT || 4002;

// ✅ Local development के लिए ही listen करो
if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => {
    console.log(`🚀 User Service running on port ${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || "development"}`);
    console.log(`🔗 Health check: http://localhost:${PORT}/health`);
  });
}

module.exports = app;
