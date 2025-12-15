const express = require("express");
const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  updateLoyaltyPoints,
  updateMembership,
  updateUserRole,
  createStaff,
  getUserBookings,
  getUserPayments,
  getUserReviews,
} = require("../controllers/userController");
const { protect, authorize } = require("../middleware/authMiddleware");
const { validateUpdateProfile } = require("../middleware/validateUser");

const router = express.Router();

// All routes are protected
router.use(protect);

// admin/manager routes - get all users (with role filter)
router.get("/", authorize("admin", "manager"), getAllUsers);

// Admin: create a new staff user
router.post("/staff", authorize("admin"), createStaff);

// User management routes
router.get("/:id", getUserById);
router.put("/:id", validateUpdateProfile, updateUser);
router.delete("/:id", authorize("admin"), deleteUser);

// Role management route (admin only)
router.patch("/:id/role", authorize("admin"), updateUserRole);

// Loyalty and membership routes
router.patch("/:id/points", authorize("admin"), updateLoyaltyPoints);
router.patch("/:id/membership", authorize("admin"), updateMembership);

// Mock integration routes
router.get("/:id/bookings", getUserBookings);
router.get("/:id/payments", getUserPayments);
router.get("/:id/reviews", getUserReviews);

module.exports = router;
