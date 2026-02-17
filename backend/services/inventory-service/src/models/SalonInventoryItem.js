import mongoose from "mongoose";

const salonInventoryItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide inventory item name"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    category: {
      type: String,
      enum: [
        "Hair Care",
        "Skincare",
        "Accessories",
        "Tools",
        "Chemicals",
        "Hygiene",
        "Other",
      ],
      required: [true, "Please select a category"],
    },
    brand: {
      type: String,
      trim: true,
      default: null,
    },
    quantity: {
      type: Number,
      required: [true, "Please provide quantity"],
      min: [0, "Quantity cannot be negative"],
      default: 0,
    },
    unit: {
      type: String,
      enum: [
        "ml",
        "grams",
        "pcs",
        "kg",
        "liters",
        "oz",
        "bottles",
        "packs",
        "boxes",
        "pairs",
        "sets",
      ],
      required: [true, "Please select a unit"],
    },
    minimumStock: {
      type: Number,
      required: [true, "Please provide minimum stock level"],
      min: [0, "Minimum stock cannot be negative"],
      default: 5,
    },
    consumptionType: {
      type: String,
      enum: ["PARTIAL", "UNIT"],
      required: [true, "Please specify consumption type"],
      description:
        "PARTIAL: quantity-based (ml, grams), UNIT: full item based (pcs, bottles)",
    },
    status: {
      type: String,
      enum: ["In Stock", "Low", "Out"],
      default: "In Stock",
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
      default: null,
    },
    imageUrl: {
      type: String,
      default: null,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: String,
      default: "System",
    },
    lastModifiedBy: {
      type: String,
      default: "System",
    },
  },
  {
    timestamps: true,
  }
);

// Middleware to update status based on quantity
salonInventoryItemSchema.pre("save", function (next) {
  if (this.quantity === 0) {
    this.status = "Out";
  } else if (this.quantity <= this.minimumStock) {
    this.status = "Low";
  } else {
    this.status = "In Stock";
  }
  next();
});

// Index for faster queries
salonInventoryItemSchema.index({ category: 1 });
salonInventoryItemSchema.index({ status: 1 });
salonInventoryItemSchema.index({ consumptionType: 1 });
salonInventoryItemSchema.index({ isActive: 1 });

const SalonInventoryItem = mongoose.model(
  "SalonInventoryItem",
  salonInventoryItemSchema
);

export default SalonInventoryItem;
