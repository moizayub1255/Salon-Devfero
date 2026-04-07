import mongoose from "mongoose";

const BookingSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: false,
      trim: true,
      default: null,
    },
    guest: {
      type: Boolean,
      default: false,
    },
    name: {
      type: String,
      required: false,
      trim: true,
      default: "",
    },
    email: {
      type: String,
      required: false,
      trim: true,
      default: "",
    },
    phone: {
      type: String,
      required: false,
      trim: true,
      default: "",
    },
    staffId: {
      type: String,
      required: false,
      trim: true,
      default: "unassigned",
    },
    staffName: {
      type: String,
      required: false,
      trim: true,
      default: null,
    },
    serviceName: {
      type: String,
      required: false,
      trim: true,
      default: null,
    },
    customerName: {
      type: String,
      required: false,
      trim: true,
      default: null,
    },
    serviceId: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: Date,
      required: true,
    },
    timeSlot: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: [
        "Pending",
        "Confirmed",
        "Checked-In",
        "In-Service",
        "Completed",
        "Cancelled",
        "No-Show",
      ],
      default: "Pending",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
    cancellationReason: {
      type: String,
      trim: true,
      default: null,
    },
    paymentStatus: {
      type: String,
      enum: ["Unpaid", "Paid"],
      default: "Unpaid",
    },
    payment: {
      type: String,
      enum: ["Cash", "Bank Transfer", "Not Paid"],
      default: "Cash",
    },
    bookingType: {
      type: String,
      enum: ["Walkin", "Prebook", "Online"],
      default: "Walkin",
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  },
);

// Index for efficient queries
BookingSchema.index({ date: 1, staffId: 1 });
BookingSchema.index({ userId: 1, date: 1 });
BookingSchema.index({ status: 1 });

// Virtual for checking if booking can be cancelled
BookingSchema.virtual("canBeCancelled").get(function () {
  const bookingTime = new Date(`${this.date.toDateString()} ${this.timeSlot}`);
  const now = new Date();
  const hoursDifference = (bookingTime - now) / (1000 * 60 * 60);
  return (
    hoursDifference > 12 &&
    this.status !== "Completed" &&
    this.status !== "Cancelled"
  );
});

const Booking = mongoose.model("Booking", BookingSchema);

export default Booking;
