import mongoose from "mongoose";

const InventoryItemSchema = new mongoose.Schema(
  {
    itemId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    brand: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
    },
    unit: {
      type: String,
      required: true,
      trim: true,
    },
    reorderLevel: {
      type: Number,
      required: true,
      min: 0,
    },
    pricePerUnit: {
      type: Number,
      required: true,
      min: 0,
    },
    supplier: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    imageUrl: {
      type: String,
      default: "",
    },
    publicId: {
      type: String,
      default: "",
    },
    lastRestocked: {
      type: Date,
      default: Date.now,
    },
    nextRestockDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
InventoryItemSchema.index({ name: 1, category: 1 });
InventoryItemSchema.index({ quantity: 1 });
InventoryItemSchema.index({ reorderLevel: 1 });

// Virtual for checking if item is low stock
InventoryItemSchema.virtual("isLowStock").get(function () {
  return this.quantity < this.reorderLevel;
});

// Method to check and trigger low stock alert
InventoryItemSchema.methods.checkLowStock = function () {
  if (this.quantity < this.reorderLevel) {
    console.log(
      `🚨 Low stock alert: ${this.name} (Remaining: ${this.quantity})`
    );
    return true;
  }
  return false;
};

const InventoryItem = mongoose.model("InventoryItem", InventoryItemSchema);

export default InventoryItem;
