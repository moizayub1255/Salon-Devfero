const UserService = require("../services/userService");

const getAllUsers = async (req, res) => {
  try {
    const {
      role,
      membership,
      status,
      search,
      page = 1,
      limit = 10,
    } = req.query;

    const filters = { role, membership, status, search };
    const result = await UserService.getAllUsers(
      filters,
      parseInt(page),
      parseInt(limit),
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await UserService.getUserById(req.params.id);

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

const updateUser = async (req, res) => {
  try {
    const updateData = { ...req.body };
    // Handle profile image upload if file was provided
    if (req.file) {
      updateData.profileImage = req.file.path; // Cloudinary URL from multer
    }
    // Pass the requester (req.user) so service can enforce ownership/admin rules
    const user = await UserService.updateUser(
      req.params.id,
      updateData,
      req.user,
    );

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: user,
    });
  } catch (error) {
    const status = /not authorized/i.test(error.message) ? 403 : 400;
    res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteUser = async (req, res) => {
  try {
    const result = await UserService.deleteUser(req.params.id);

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

const updateLoyaltyPoints = async (req, res) => {
  try {
    const { points, action = "add" } = req.body;
    const user = await UserService.updateLoyaltyPoints(
      req.params.id,
      points,
      action,
    );

    res.status(200).json({
      success: true,
      message: `Loyalty points ${action}ed successfully`,
      data: user,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const updateMembership = async (req, res) => {
  try {
    const { membership } = req.body;
    const user = await UserService.updateMembership(req.params.id, membership);

    res.status(200).json({
      success: true,
      message: "Membership updated successfully",
      data: user,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Mock integration endpoints
const getUserBookings = async (req, res) => {
  try {
    const bookings = await UserService.getUserBookings(req.params.id);

    res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getUserPayments = async (req, res) => {
  try {
    const payments = await UserService.getUserPayments(req.params.id);

    res.status(200).json({
      success: true,
      data: payments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getUserReviews = async (req, res) => {
  try {
    const reviews = await UserService.getUserReviews(req.params.id);

    res.status(200).json({
      success: true,
      data: reviews,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    // Validate role
    const validRoles = ["Customer", "Staff", "Manager", "Admin"];
    if (!role || !validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: `Invalid role. Must be one of: ${validRoles.join(", ")}`,
      });
    }

    const user = await UserService.updateUser(req.params.id, { role });

    res.status(200).json({
      success: true,
      message: `User role updated to ${role}`,
      data: user,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const createStaff = async (req, res) => {
  try {
    const { name, email, phone, role = "Staff", password } = req.body;

    // Validate required fields
    if (!name || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and phone are required",
      });
    }

    // Create staff user with the specified role (default to Staff)
    const user = await UserService.createStaffUser({
      name,
      email,
      phone,
      role: role === "Manager" ? "Manager" : "Staff",
      password,
    });

    res.status(201).json({
      success: true,
      message: "Staff user created successfully",
      data: user,
    });
  } catch (error) {
    const status = error.message.includes("already exists") ? 400 : 500;
    res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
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
};
