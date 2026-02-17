const mongoose = require("mongoose");

const SettingsSchema = new mongoose.Schema({
  // General Settings
  salonName: {
    type: String,
    default: "Salon Name",
    trim: true,
  },
  salonLogo: {
    type: String,
    default: null,
  },
  salonPhone: {
    type: String,
    default: "",
    trim: true,
  },
  salonEmail: {
    type: String,
    default: "",
    lowercase: true,
    trim: true,
  },
  salonAddress: {
    type: String,
    default: "",
    trim: true,
  },
  salonWhatsapp: {
    type: String,
    default: "",
    trim: true,
  },
  timezone: {
    type: String,
    default: "UTC",
  },
  currency: {
    type: String,
    default: "USD",
  },

  // Business Hours Settings
  businessHours: {
    monday: {
      isOpen: { type: Boolean, default: true },
      openingTime: { type: String, default: "09:00" },
      closingTime: { type: String, default: "18:00" },
    },
    tuesday: {
      isOpen: { type: Boolean, default: true },
      openingTime: { type: String, default: "09:00" },
      closingTime: { type: String, default: "18:00" },
    },
    wednesday: {
      isOpen: { type: Boolean, default: true },
      openingTime: { type: String, default: "09:00" },
      closingTime: { type: String, default: "18:00" },
    },
    thursday: {
      isOpen: { type: Boolean, default: true },
      openingTime: { type: String, default: "09:00" },
      closingTime: { type: String, default: "18:00" },
    },
    friday: {
      isOpen: { type: Boolean, default: true },
      openingTime: { type: String, default: "09:00" },
      closingTime: { type: String, default: "18:00" },
    },
    saturday: {
      isOpen: { type: Boolean, default: true },
      openingTime: { type: String, default: "10:00" },
      closingTime: { type: String, default: "17:00" },
    },
    sunday: {
      isOpen: { type: Boolean, default: false },
      openingTime: { type: String, default: "10:00" },
      closingTime: { type: String, default: "17:00" },
    },
  },

  // Custom Date-Based Closures
  customClosures: [
    {
      startDate: {
        type: Date,
        required: true,
      },
      endDate: {
        type: Date,
        required: true,
      },
      reason: {
        type: String,
        default: "",
        trim: true,
      },
      createdAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],

  // Notification Settings
  notificationSettings: {
    emailNotifications: { type: Boolean, default: true },
    whatsappNotifications: { type: Boolean, default: false },
    smsNotifications: { type: Boolean, default: false },
  },

  // Payment Settings
  paymentSettings: {
    cashPaymentEnabled: { type: Boolean, default: true },
    onlinePaymentEnabled: { type: Boolean, default: false },
    advancePaymentPercentage: { type: Number, default: 30, min: 0, max: 100 },
  },

  // Staff & Role Settings
  staffSettings: {
    allowStaffAccounts: { type: Boolean, default: true },
  },

  // Metadata
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update the updatedAt timestamp before saving
SettingsSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("Settings", SettingsSchema);
