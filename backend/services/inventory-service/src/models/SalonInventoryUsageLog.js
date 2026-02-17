import mongoose from "mongoose";

const salonInventoryUsageLogSchema = new mongoose.Schema(
  {
    appointmentId: {
      type: String,
      required: [true, "Appointment ID is required"],
    },
    serviceId: {
      type: String,
      required: [true, "Service ID is required"],
    },
    inventoryItemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SalonInventoryItem",
      required: [true, "Inventory Item ID is required"],
    },
    itemName: {
      type: String,
      required: true,
    },
    consumptionType: {
      type: String,
      enum: ["PARTIAL", "UNIT"],
      required: true,
    },
    quantityDeducted: {
      type: Number,
      required: [true, "Quantity deducted is required"],
      min: [0, "Quantity cannot be negative"],
    },
    unit: {
      type: String,
      required: true,
    },
    quantityBefore: {
      type: Number,
      required: true,
    },
    quantityAfter: {
      type: Number,
      required: true,
    },
    updatedBy: {
      type: String,
      required: [true, "Staff/Admin ID is required"],
      description: "Staff or Admin who logged this consumption",
    },
    updatedByRole: {
      type: String,
      enum: ["STAFF", "ADMIN"],
      required: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, "Notes cannot exceed 500 characters"],
      default: null,
    },
    isReversed: {
      type: Boolean,
      default: false,
    },
    reversedAt: {
      type: Date,
      default: null,
    },
    reversedBy: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
salonInventoryUsageLogSchema.index({ appointmentId: 1 });
salonInventoryUsageLogSchema.index({ serviceId: 1 });
salonInventoryUsageLogSchema.index({ inventoryItemId: 1 });
salonInventoryUsageLogSchema.index({ isReversed: 1 });
salonInventoryUsageLogSchema.index({ createdAt: -1 });

const SalonInventoryUsageLog = mongoose.model(
  "SalonInventoryUsageLog",
  salonInventoryUsageLogSchema
);

export default SalonInventoryUsageLog;
