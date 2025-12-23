import express from "express";
import upload from "../middleware/uploadMiddleware.js";
import {
  createBooking,
  getBookings,
  getBooking,
  updateBooking,
  cancelBooking,
  deleteBooking,
  getAvailability,
  getServiceCatalog,
  getBookingStats,
  createService,
  updateService,
  deleteService,
  createStaff,
  updateStaff,
  deleteStaff,
  createWalkInPayment,
  getWalkInPayments,
  getAllWalkInPayments,
  createServiceCollection,
  getAllServiceCollections,
  updateServiceCollection,
  deleteServiceCollection,
} from "../controllers/bookingController.js";
import {
  createPrebooking,
  getPrebookings,
  updatePrebookingItem,
} from "../controllers/prebookingController.js";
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
// Admin permanent delete (unprotected for now)
router.delete("/admin/bookings/:id", validateBookingId, deleteBooking);

// Availability routes
router.get("/availability", getAvailability);
router.get("/services", getServiceCatalog);

// Admin: Service Collections endpoints
router.post("/admin/collections", createServiceCollection);
router.get("/admin/collections", getAllServiceCollections);
router.put("/admin/collections/:id", updateServiceCollection);
router.delete("/admin/collections/:id", deleteServiceCollection);

// Admin management endpoints (unprotected for now - add auth in future)
router.post("/admin/services", upload.single("image"), createService);
router.put("/admin/services/:id", upload.single("image"), updateService);
router.delete("/admin/services/:id", deleteService);
router.post("/admin/staff", createStaff);
router.put("/admin/staff/:id", updateStaff);
router.delete("/admin/staff/:id", deleteStaff);

// Walk-in customer payment routes
router.post("/walk-in-payments", createWalkInPayment);
router.get("/walk-in-payments/staff/:staffId", getWalkInPayments);
router.get("/walk-in-payments", getAllWalkInPayments);

// Stats route
router.get("/stats", getBookingStats);

// Prebooking endpoints (new separate flow)
router.post("/prebookings", createPrebooking);
router.get("/prebookings", getPrebookings);
router.put("/prebookings/:prebookingId/items/:itemIndex", updatePrebookingItem);

export default router;
