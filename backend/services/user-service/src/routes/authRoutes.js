const express = require("express");
const {
  register,
  login,
  getProfile,
  clerkSignup,
  clerkSignin,
} = require("../controllers/authController");
const {
  validateRegistration,
  validateLogin,
} = require("../middleware/validateUser");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

// Error handling wrapper for multer
const handleMulterError = (err, req, res, next) => {
  if (err) {
    console.error("Multer error:", err);
    return res.status(400).json({
      success: false,
      message: err.message || "File upload failed",
    });
  }
  next();
};

router.post(
  "/register",
  (req, res, next) => {
    upload.single("profileImage")(req, res, (err) => {
      handleMulterError(err, req, res, next);
    });
  },
  validateRegistration,
  register,
);
router.post("/login", validateLogin, login);
router.post("/clerk-signup", clerkSignup);
router.post("/clerk-signin", clerkSignin);
router.get("/profile", protect, getProfile);

module.exports = router;
