const mongoose = require("mongoose");

const LeaveRequestSchema = new mongoose.Schema({
  staffId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "Staff ID is required"],
    index: true,
  },
  staffName: {
    type: String,
    required: true,
  },
  leaveDate: {
    type: Date,
    required: [true, "Leave date is required"],
  },
  duration: {
    type: String,
    enum: ["1", "2", "3", "4", "5", "Half"],
    default: "1",
    required: true,
  },
  leaveType: {
    type: String,
    enum: ["Casual", "Sick", "Personal", "Emergency"],
    default: "Casual",
    required: true,
  },
  reason: {
    type: String,
    required: [true, "Reason is required"],
    minlength: [5, "Reason must be at least 5 characters"],
    maxlength: [500, "Reason cannot exceed 500 characters"],
  },
  status: {
    type: String,
    enum: ["Pending", "Approved", "Rejected"],
    default: "Pending",
    index: true,
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
  rejectedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
  rejectionReason: {
    type: String,
    default: null,
    maxlength: [500, "Rejection reason cannot exceed 500 characters"],
  },
  approvedAt: {
    type: Date,
    default: null,
  },
  rejectedAt: {
    type: Date,
    default: null,
  },
  requestedAt: {
    type: Date,
    default: Date.now,
    index: true,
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

// Index for finding pending requests
LeaveRequestSchema.index({ status: 1, staffId: 1 });
LeaveRequestSchema.index({ leaveDate: 1 });

// Pre-save middleware to update updatedAt
LeaveRequestSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("LeaveRequest", LeaveRequestSchema);
