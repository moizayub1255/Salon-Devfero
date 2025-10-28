import express from "express";
import {
  createBooking,
  getBookings,
  getBooking,
  updateBooking,
  cancelBooking,
  getAvailability,
  getServiceCatalog,
  getBookingStats,
} from "../controllers/bookingController.js";
import {
  validateCreateBooking,
  validateUpdateBooking,
  validateBookingId,
} from "../middleware/validateBooking.js";

const router = express.Router();

// Booking routes
router.post("/bookings", validateCreateBooking, createBooking);
router.get("/bookings", getBookings);
router.get("/bookings/:id", validateBookingId, getBooking);
router.put(
  "/bookings/:id",
  validateBookingId,
  validateUpdateBooking,
  updateBooking
);
router.delete("/bookings/:id", validateBookingId, cancelBooking);

// Availability routes
router.get("/availability", getAvailability);
router.get("/services", getServiceCatalog);

// Stats route
router.get("/stats", getBookingStats);

export default router;
