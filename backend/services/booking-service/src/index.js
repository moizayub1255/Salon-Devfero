import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";

import connectDB from "./config/db.js";
import bookingRoutes from "./routes/bookingRoutes.js";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 4001;

// Connect to database
connectDB();

// Security middleware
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
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  exposedHeaders: ["Authorization"],
  maxAge: 86400,
};
app.use(cors(corsOptions));
// Enable preflight across the board
app.options("*", cors(corsOptions));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Body parsing middleware - increase limits for file uploads
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Routes
app.use("/api", bookingRoutes);

// Debug endpoint to inspect incoming headers (temporary)
app.get("/api/debug/headers", (req, res) => {
  res.status(200).json({
    success: true,
    headers: req.headers,
  });
});

// Health check route
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Booking Service is running",
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error("Unhandled error:", error);
  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

// ✅ Local development के लिए ही listen करो
if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => {
    console.log(`🎯 Booking Service running on port ${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV}`);
    console.log(`🔗 Health check: http://localhost:${PORT}/health`);
  });
}

export default app;
