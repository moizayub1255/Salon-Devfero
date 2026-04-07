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

// Add a simple SSE stream for leave updates. Accept token via query param for EventSource.
const { verifyToken } = require("../utils/jwtHelper");
const User = require("../models/User");
const { addClient, removeClient } = require("../utils/leaveBroadcaster");

router.get("/stream", async (req, res) => {
  try {
    // Allow token via query param or Authorization header
    const token =
      req.query.token || (req.headers.authorization || "").split(" ")[1];
    if (!token) return res.status(401).end();

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (e) {
      return res.status(401).end();
    }

    const user = await User.findById(decoded.userId).select("-password");
    if (!user) return res.status(401).end();

    // Set headers for SSE
    res.writeHead(200, {
      Connection: "keep-alive",
      "Cache-Control": "no-cache",
      "Content-Type": "text/event-stream",
      "Access-Control-Allow-Origin": req.headers.origin || "*",
    });

    // send a comment to keep alive
    res.write(`:connected\n\n`);

    addClient(res);

    req.on("close", () => {
      removeClient(res);
    });
  } catch (err) {
    console.error("SSE stream error", err);
    res.status(500).end();
  }
});

// All other routes are protected
router.use(protect);

// Staff routes
// Create leave request (staff only)
router.post("/", authorize("staff"), createLeaveRequest);

// Get own leave requests
router.get("/my-requests", getMyLeaveRequests);

// Get leave statistics
router.get("/statistics", getLeaveStatistics);

// Admin/Manager routes - MUST come after other routes
// Get all leave requests (accessible by admin and manager)
router.get(
  "/",
  (req, res, next) => {
    // Custom auth check for manager/admin
    const userRole = (req.user?.role || "").toLowerCase();
    console.log(
      `[Leave Routes] User role: ${req.user?.role} (normalized: ${userRole})`,
    );

    if (userRole !== "admin" && userRole !== "manager") {
      console.log(
        `[Leave Routes] Access denied - role ${req.user?.role} not in ['admin', 'manager']`,
      );
      return res.status(403).json({
        success: false,
        message: `User role "${req.user?.role}" is not authorized. Only admin and manager can access leave requests.`,
      });
    }
    next();
  },
  getAllLeaveRequests,
);

// Get specific leave request
router.get("/:id", getLeaveRequestById);

// Approve leave request (manager/admin only)
router.put("/:id/approve", authorize("admin", "manager"), approveLeaveRequest);

// Reject leave request (manager/admin only)
router.put("/:id/reject", authorize("admin", "manager"), rejectLeaveRequest);

module.exports = router;
