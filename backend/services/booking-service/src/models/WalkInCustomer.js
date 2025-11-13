import mongoose from "mongoose";

const WalkInCustomerSchema = new mongoose.Schema(
  {
    staffId: {
      type: String,
      required: true,
      trim: true,
    },
    clientName: {
      type: String,
      required: true,
      trim: true,
    },
    serviceTaken: {
      type: String,
      required: true,
      trim: true,
    },
    amountReceived: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMethod: {
      type: String,
      enum: ["Cash"],
      default: "Cash",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Index for efficient queries
WalkInCustomerSchema.index({ staffId: 1, createdAt: -1 });
WalkInCustomerSchema.index({ createdAt: -1 });

export default mongoose.model("WalkInCustomer", WalkInCustomerSchema);
