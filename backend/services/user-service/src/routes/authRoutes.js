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

router.post(
  "/register",
  upload.single("profileImage"),
  validateRegistration,
  register,
);
router.post("/login", validateLogin, login);
router.post("/clerk-signup", clerkSignup);
router.post("/clerk-signin", clerkSignin);
router.get("/profile", protect, getProfile);

module.exports = router;
