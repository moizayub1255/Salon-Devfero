const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const UserSchema = new mongoose.Schema({
  clerkId: {
    type: String,
    default: null,
    index: true,
  },
  name: {
    type: String,
    required: [true, "Name is required"],
    trim: true,
    maxlength: [100, "Name cannot be more than 100 characters"],
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    unique: true,
    lowercase: true,
    trim: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      "Please enter a valid email",
    ],
  },
  phone: {
    type: String,
    default: null,
    trim: true,
  },
  password: {
    type: String,
    default: null,
    minlength: [6, "Password must be at least 6 characters"],
  },
  profileImage: {
    type: String,
    default: null,
  },
  role: {
    type: String,
    enum: ["Customer", "Staff", "Manager", "Admin"],
    default: "Customer",
  },
  // Business-facing staff identifier (optional) - set when a user is assigned as staff
  staffId: {
    type: String,
    trim: true,
    default: null,
    index: true,
  },
  membership: {
    type: String,
    enum: ["None", "Silver", "Gold", "Platinum"],
    default: "None",
  },
  loyaltyPoints: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ["Active", "Suspended", "Deleted", "Inactive"],
    default: "Active",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Indexes
UserSchema.index({ email: 1 });
UserSchema.index({ phone: 1, sparse: true }); // Sparse to allow null values
UserSchema.index({ role: 1 });
UserSchema.index({ status: 1 });
UserSchema.index({ membership: 1 });
UserSchema.index({ clerkId: 1 });

// Pre-save middleware to hash password (only for non-Clerk users)
UserSchema.pre("save", async function (next) {
  if (!this.isModified("password") || !this.password) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Pre-save middleware to update updatedAt
UserSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

// Method to check password
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Method to update loyalty points and membership
UserSchema.methods.updateLoyaltyPoints = async function (points) {
  this.loyaltyPoints += points;

  // Auto-update membership based on loyalty points
  if (this.loyaltyPoints >= 1000) {
    this.membership = "Platinum";
  } else if (this.loyaltyPoints >= 500) {
    this.membership = "Gold";
  } else if (this.loyaltyPoints >= 100) {
    this.membership = "Silver";
  } else {
    this.membership = "None";
  }

  await this.save();
  return this;
};

// Method to soft delete
UserSchema.methods.softDelete = async function () {
  this.status = "Deleted";
  await this.save();
  return this;
};

module.exports = mongoose.model("User", UserSchema);
