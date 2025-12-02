const express = require("express");
const {
  createLeaveRequest,
  getAllLeaveRequests,
  getMyLeaveRequests,
  getLeaveRequestById,
  approveLeaveRequest,
  rejectLeaveRequest,
  getLeaveStatistics,
} = require("../controllers/leaveController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// All routes are protected
router.use(protect);

// Staff routes
// Create leave request (staff only)
router.post("/", authorize("staff"), createLeaveRequest);

// Get own leave requests
router.get("/my-requests", getMyLeaveRequests);

// Get leave statistics
router.get("/statistics", getLeaveStatistics);

// Admin/Manager routes
// Get all leave requests
router.get("/", authorize("admin", "manager"), getAllLeaveRequests);

// Get specific leave request
router.get("/:id", getLeaveRequestById);

// Approve leave request (manager/admin only)
router.put("/:id/approve", authorize("admin", "manager"), approveLeaveRequest);

// Reject leave request (manager/admin only)
router.put("/:id/reject", authorize("admin", "manager"), rejectLeaveRequest);

module.exports = router;
