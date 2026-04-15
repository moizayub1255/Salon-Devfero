// config/db.js
import mongoose from "mongoose";

// ✅ Connection cache - Vercel serverless mein har request pe 
// naya connection nahi banega
let cachedConnection = null;

const connectDB = async () => {
  // Agar already connected hai toh return karo
  if (cachedConnection && mongoose.connection.readyState === 1) {
    console.log("Using cached MongoDB connection");
    return cachedConnection;
  }

  try {
    const mongoURI = process.env.MONGO_URI ;
    
    if (!mongoURI) {
      throw new Error("MONGO_URI environment variable is not set!");
    }

    const conn = await mongoose.connect(mongoURI, {
      // ✅ Vercel serverless ke liye zaroori options
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 10000,
      maxPoolSize: 10,
      minPoolSize: 0,
      maxIdleTimeMS: 10000,
      // ✅ Deprecated warning band karo
      // useUnifiedTopology deprecated warning aa rahi thi logs mein
    });

    cachedConnection = conn;
    console.log(`Connected to MongoDB (${conn.connection.name})`);
    return conn;

  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    cachedConnection = null;
    throw error; // Upar propagate karo
  }
};

export default connectDB;