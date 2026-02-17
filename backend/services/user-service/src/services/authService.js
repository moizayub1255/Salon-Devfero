const User = require("../models/User");
const { generateToken } = require("../utils/jwtHelper");
const NotificationService = require("../utils/sendNotification");

class AuthService {
  static async registerUser(userData) {
    const { name, email, phone, password, role, profileImage } = userData;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { phone }],
    });

    if (existingUser) {
      throw new Error("User with this email or phone already exists");
    }

    // Create user
    const user = await User.create({
      name,
      email,
      phone,
      password,
      profileImage: profileImage || null,
      role: role || "Customer",
    });

    // Send welcome notification
    await NotificationService.sendWelcomeEmail(user);

    // Generate token with role included
    const token = generateToken(user._id, user.role);

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        profileImage: user.profileImage,
        staffId: user.staffId || null,
        role: user.role,
        membership: user.membership,
        loyaltyPoints: user.loyaltyPoints,
        status: user.status,
      },
      token,
    };
  }

  static async loginUser(email, password) {
    // Find user and include password for comparison
    const normalizedEmail =
      typeof email === "string" ? email.toLowerCase().trim() : email;
    const user = await User.findOne({
      email: normalizedEmail,
      status: "Active",
    }).select("+password");

    if (!user || !(await user.matchPassword(password))) {
      throw new Error("Invalid email or password");
    }

    // Generate token with role included
    const token = generateToken(user._id, user.role);

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        profileImage: user.profileImage,
        staffId: user.staffId || null,
        role: user.role,
        membership: user.membership,
        loyaltyPoints: user.loyaltyPoints,
        status: user.status,
      },
      token,
    };
  }

  static async getProfile(userId) {
    const user = await User.findById(userId);

    if (!user) {
      throw new Error("User not found");
    }

    return user;
  }
}

module.exports = AuthService;
