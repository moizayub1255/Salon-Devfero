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
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

// All routes are protected
router.use(protect);

// admin/manager routes - get all users (with role filter)
router.get("/", authorize("admin", "manager"), getAllUsers);

// Admin and Manager: create a new staff user
router.post("/staff", authorize("admin", "manager"), createStaff);

// User management routes
router.get("/:id", getUserById);
// Handle optional image upload in profile update
router.put(
  "/:id",
  (req, res, next) => {
    upload.single("profileImage")(req, res, (err) => {
      if (err) {
        console.error("Multer error:", err);
        return res.status(400).json({
          success: false,
          message: err.message || "File upload failed",
        });
      }
      next();
    });
  },
  validateUpdateProfile,
  updateUser,
);
router.delete("/:id", authorize("admin", "manager"), deleteUser);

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
