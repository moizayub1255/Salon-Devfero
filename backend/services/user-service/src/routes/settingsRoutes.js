const express = require("express");
const router = express.Router();
const settingsController = require("../controllers/settingsController");
const { protect, authorize } = require("../middleware/authMiddleware");

// Get settings (public access - needed for clients and admin)
router.get("/", settingsController.getSettings);

// Update settings (admin only)
router.put("/", protect, authorize("Admin"), settingsController.updateSettings);

// Update business hours specifically (admin only)
router.put(
  "/business-hours",
  protect,
  authorize("Admin"),
  settingsController.updateBusinessHours
);

// Check if a time is within business hours (public access - needed for booking validation)
router.get("/check-hours", settingsController.checkBusinessHours);

module.exports = router;
