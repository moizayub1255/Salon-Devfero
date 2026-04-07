const LeaveRequest = require("../models/LeaveRequest");
const User = require("../models/User");
const { broadcast } = require("../utils/leaveBroadcaster");

// Create a new leave request
const createLeaveRequest = async (req, res) => {
  try {
    const { leaveDate, duration, leaveType, reason } = req.body;
    const staffId = req.user._id;
    const staffName = req.user.name;

    // Validate required fields
    if (!leaveDate || !duration || !leaveType || !reason) {
      return res.status(400).json({
        success: false,
        message:
          "Missing required fields: leaveDate, duration, leaveType, reason",
      });
    }

    // Validate leave date is not in the past
    const requestedDate = new Date(leaveDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (requestedDate < today) {
      return res.status(400).json({
        success: false,
        message: "Leave date cannot be in the past",
      });
    }

    // Check if staff already has a pending request for the same date
    const existingRequest = await LeaveRequest.findOne({
      staffId,
      leaveDate: {
        $gte: new Date(leaveDate).setHours(0, 0, 0, 0),
        $lt: new Date(leaveDate).setHours(23, 59, 59, 999),
      },
      status: "Pending",
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: "You already have a pending leave request for this date",
      });
    }

    // Create leave request
    const leaveRequest = new LeaveRequest({
      staffId,
      staffName,
      leaveDate: new Date(leaveDate),
      duration,
      leaveType,
      reason,
    });

    await leaveRequest.save();
    // Notify SSE clients about new request
    try {
      broadcast("leave-created", leaveRequest);
    } catch (e) {
      console.warn("Failed to broadcast leave-created", e);
    }

    res.status(201).json({
      success: true,
      message: "Leave request submitted successfully",
      data: leaveRequest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all leave requests (for admin/manager)
const getAllLeaveRequests = async (req, res) => {
  try {
    console.log("📡 [getAllLeaveRequests] API called");
    console.log("  - User ID:", req.user?._id);
    console.log("  - User Role:", req.user?.role);

    const { status, staffId, page = 1, limit = 20 } = req.query;
    const filters = {};

    if (status) filters.status = status;
    if (staffId) filters.staffId = staffId;

    console.log("  - Filters:", filters);

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const requests = await LeaveRequest.find(filters)
      .populate("staffId", "name email phone")
      .populate("approvedBy", "name")
      .populate("rejectedBy", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await LeaveRequest.countDocuments(filters);

    console.log("📊 [getAllLeaveRequests] DB Query Results:");
    console.log("  - Total requests in DB:", total);
    console.log("  - Requests with filters:", requests.length);
    console.log(
      "  - First request sample:",
      JSON.stringify(requests[0], null, 2)?.substring(0, 200),
    );

    res.status(200).json({
      success: true,
      data: {
        requests,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    console.error("❌ [getAllLeaveRequests] Error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get staff's own leave requests
const getMyLeaveRequests = async (req, res) => {
  try {
    const staffId = req.user._id;
    const { status, page = 1, limit = 10 } = req.query;

    const filters = { staffId };
    if (status) filters.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const requests = await LeaveRequest.find(filters)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await LeaveRequest.countDocuments(filters);

    res.status(200).json({
      success: true,
      data: {
        requests,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get single leave request
const getLeaveRequestById = async (req, res) => {
  try {
    const { id } = req.params;

    const request = await LeaveRequest.findById(id)
      .populate("staffId", "name email phone")
      .populate("approvedBy", "name")
      .populate("rejectedBy", "name");

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Leave request not found",
      });
    }

    res.status(200).json({
      success: true,
      data: request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Approve leave request (Manager/Admin only)
const approveLeaveRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const managerId = req.user._id;

    // Check if requester is manager or admin
    if (req.user.role !== "Manager" && req.user.role !== "Admin") {
      return res.status(403).json({
        success: false,
        message: "Only managers and admins can approve leave requests",
      });
    }

    const leaveRequest = await LeaveRequest.findById(id);

    if (!leaveRequest) {
      return res.status(404).json({
        success: false,
        message: "Leave request not found",
      });
    }

    if (leaveRequest.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: `Cannot approve a ${leaveRequest.status.toLowerCase()} leave request`,
      });
    }

    leaveRequest.status = "Approved";
    leaveRequest.approvedBy = managerId;
    leaveRequest.approvedAt = new Date();

    await leaveRequest.save();
    try {
      broadcast("leave-updated", leaveRequest);
    } catch (e) {
      console.warn("Failed to broadcast leave-updated", e);
    }

    res.status(200).json({
      success: true,
      message: "Leave request approved",
      data: leaveRequest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Reject leave request (Manager/Admin only)
const rejectLeaveRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;
    const managerId = req.user._id;

    // Check if requester is manager or admin
    if (req.user.role !== "Manager" && req.user.role !== "Admin") {
      return res.status(403).json({
        success: false,
        message: "Only managers and admins can reject leave requests",
      });
    }

    if (!rejectionReason) {
      return res.status(400).json({
        success: false,
        message: "Rejection reason is required",
      });
    }

    const leaveRequest = await LeaveRequest.findById(id);

    if (!leaveRequest) {
      return res.status(404).json({
        success: false,
        message: "Leave request not found",
      });
    }

    if (leaveRequest.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: `Cannot reject a ${leaveRequest.status.toLowerCase()} leave request`,
      });
    }

    leaveRequest.status = "Rejected";
    leaveRequest.rejectedBy = managerId;
    leaveRequest.rejectionReason = rejectionReason;
    leaveRequest.rejectedAt = new Date();

    await leaveRequest.save();
    try {
      broadcast("leave-updated", leaveRequest);
    } catch (e) {
      console.warn("Failed to broadcast leave-updated", e);
    }

    res.status(200).json({
      success: true,
      message: "Leave request rejected",
      data: leaveRequest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get leave statistics (for managers/admins)
const getLeaveStatistics = async (req, res) => {
  try {
    const { staffId } = req.query;
    const filters = {};

    if (staffId) filters.staffId = staffId;

    const totalRequests = await LeaveRequest.countDocuments(filters);
    const pendingRequests = await LeaveRequest.countDocuments({
      ...filters,
      status: "Pending",
    });
    const approvedRequests = await LeaveRequest.countDocuments({
      ...filters,
      status: "Approved",
    });
    const rejectedRequests = await LeaveRequest.countDocuments({
      ...filters,
      status: "Rejected",
    });

    res.status(200).json({
      success: true,
      data: {
        totalRequests,
        pendingRequests,
        approvedRequests,
        rejectedRequests,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createLeaveRequest,
  getAllLeaveRequests,
  getMyLeaveRequests,
  getLeaveRequestById,
  approveLeaveRequest,
  rejectLeaveRequest,
  getLeaveStatistics,
};
