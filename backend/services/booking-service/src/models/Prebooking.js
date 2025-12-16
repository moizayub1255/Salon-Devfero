import mongoose from "mongoose";

const PrebookingItemSchema = new mongoose.Schema(
  {
    serviceId: { type: String, required: true, trim: true },
    timeSlot: { type: String, required: true, trim: true },
    staffId: {
      type: String,
      required: false,
      trim: true,
      default: "unassigned",
    },
    price: { type: Number, required: false, default: 0 },
    payment: {
      type: String,
      enum: ["Cash", "Bank Transfer", "Not Paid"],
      default: "Not Paid",
    },
  },
  { _id: false }
);

const PrebookingSchema = new mongoose.Schema(
  {
    userId: { type: String, required: false, trim: true, default: null },
    date: { type: Date, required: true },
    items: { type: [PrebookingItemSchema], required: true },
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Cancelled"],
      default: "Pending",
    },
    payment: {
      type: String,
      enum: ["Cash", "Bank Transfer", "Not Paid"],
      default: "Not Paid",
    },
    totalPrice: {
      type: Number,
      required: true,
      default: 0,
    },
    bookingType: {
      type: String,
      enum: ["Prebook"],
      default: "Prebook",
    },
  },
  { timestamps: true }
);

PrebookingSchema.index({ date: 1 });
PrebookingSchema.index({ userId: 1 });

const Prebooking = mongoose.model("Prebooking", PrebookingSchema);

export default Prebooking;
