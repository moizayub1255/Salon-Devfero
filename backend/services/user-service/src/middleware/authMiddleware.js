const { verifyToken } = require("../utils/jwtHelper");
const User = require("../models/User");

const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized to access this route",
      });
    }

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.userId).select("-password");

    if (!user || user.status === "Deleted") {
      return res.status(401).json({
        success: false,
        message: "User not found or account deleted",
      });
    }

    if (user.status === "Suspended") {
      return res.status(401).json({
        success: false,
        message: "Account suspended. Please contact support.",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Not authorized to access this route",
    });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    // Convert roles to lowercase for case-insensitive comparison
    const normalizedRoles = roles.map((r) => r.toLowerCase());
    const userRole = req.user.role.toLowerCase();

    if (!normalizedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: `User role ${req.user.role} is not authorized to access this route`,
      });
    }
    next();
  };
};

module.exports = {
  protect,
  authorize,
};
