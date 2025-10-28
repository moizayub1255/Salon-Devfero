import mongoose from "mongoose";

// Validation middleware for booking creation
export const validateCreateBooking = (req, res, next) => {
  const { userId, staffId, serviceId, date, timeSlot } = req.body;

  const errors = [];

  if (!userId || typeof userId !== "string") {
    errors.push("Valid userId is required");
  }

  if (!staffId || typeof staffId !== "string") {
    errors.push("Valid staffId is required");
  }

  if (!serviceId || typeof serviceId !== "string") {
    errors.push("Valid serviceId is required");
  }

  if (!date || isNaN(Date.parse(date))) {
    errors.push("Valid date is required");
  }

  if (!timeSlot || typeof timeSlot !== "string") {
    errors.push("Valid timeSlot is required");
  }

  // Validate time slot format (HH:MM-HH:MM)
  const timeSlotRegex =
    /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]-([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
  if (timeSlot && !timeSlotRegex.test(timeSlot)) {
    errors.push("Time slot must be in format HH:MM-HH:MM");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
    });
  }

  next();
};

// Validation middleware for booking update
export const validateUpdateBooking = (req, res, next) => {
  const { date, timeSlot, status } = req.body;

  const errors = [];

  if (date && isNaN(Date.parse(date))) {
    errors.push("Valid date is required");
  }

  if (timeSlot) {
    const timeSlotRegex =
      /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]-([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeSlotRegex.test(timeSlot)) {
      errors.push("Time slot must be in format HH:MM-HH:MM");
    }
  }

  if (
    status &&
    ![
      "Pending",
      "Confirmed",
      "Checked-In",
      "In-Service",
      "Completed",
      "Cancelled",
      "No-Show",
    ].includes(status)
  ) {
    errors.push("Invalid status value");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
    });
  }

  next();
};

// Validate booking ID
export const validateBookingId = (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid booking ID format",
    });
  }

  next();
};
