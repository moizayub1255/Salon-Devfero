const express = require("express");
const router = express.Router();
const settingsController = require("../controllers/settingsController");
const { protect, authorize } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// Helper to run multer and surface multer errors as JSON
const runMulter = (fieldName) => (req, res, next) => {
  upload.single(fieldName)(req, res, (err) => {
    if (err) {
      console.error("Multer error:", err);
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
};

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

// Upload a file (admin only) - server-side Cloudinary via multer-storage-cloudinary
router.post(
  "/upload",
  protect,
  authorize("Admin"),
  runMulter("file"),
  (req, res) => {
    try {
      const fileUrl = req.file ? req.file.path || req.file.location : null;
      if (!fileUrl) {
        return res
          .status(500)
          .json({ success: false, message: "Upload failed" });
      }
      return res.status(200).json({ success: true, url: fileUrl });
    } catch (e) {
      console.error("Upload handler error:", e);
      return res.status(500).json({ success: false, message: e.message });
    }
  }
);

module.exports = router;
