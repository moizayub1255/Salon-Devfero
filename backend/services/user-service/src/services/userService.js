const User = require("../models/User");
const NotificationService = require("../utils/sendNotification");

class UserService {
  static async getAllUsers(filters = {}, page = 1, limit = 10) {
    const query = { status: { $ne: "Deleted" } };

    // Apply filters
    if (filters.role) query.role = filters.role;
    if (filters.membership) query.membership = filters.membership;
    if (filters.status) query.status = filters.status;
    if (filters.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: "i" } },
        { email: { $regex: filters.search, $options: "i" } },
      ];
    }

    const users = await User.find(query)
      .select("-password")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    return {
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    };
  }

  static async getUserById(userId) {
    const user = await User.findById(userId).select("-password");

    if (!user || user.status === "Deleted") {
      throw new Error("User not found");
    }

    return user;
  }

  static async updateUser(userId, updateData, requester = null) {
    // If requester is provided, enforce that only the owner or admin can update
    const isAdminContext =
      !requester || (requester && requester.role === "Admin");

    const user = await User.findById(userId).select("+password");

    if (!user) {
      throw new Error("User not found");
    }

    // Authorization: if requester is provided and not admin, ensure they update their own profile
    if (
      requester &&
      requester.role !== "Admin" &&
      user._id.toString() !== requester._id.toString()
    ) {
      throw new Error("Not authorized to update this profile");
    }

    // Allowed updates for non-admins
    const allowedUpdates = [
      "name",
      "email",
      "phone",
      "password",
      "profileImage",
    ];

    // Admins can also update role, staffId, status, membership
    if (isAdminContext) {
      allowedUpdates.push("role", "staffId", "status", "membership");
    }

    let modified = false;

    Object.keys(updateData || {}).forEach((key) => {
      if (allowedUpdates.includes(key)) {
        // Only update if value is defined (allows partial updates)
        if (
          typeof updateData[key] !== "undefined" &&
          updateData[key] !== null
        ) {
          // For password, assign directly so pre-save middleware hashes it
          user[key] = updateData[key];
          modified = true;
        }
      }
    });

    if (!modified) {
      // Nothing to update
      return user.toObject({ getters: true, virtuals: false });
    }

    // Save document so pre-save hooks run (hash password)
    await user.save();

    const result = user.toObject();
    delete result.password;
    return result;
  }

  static async deleteUser(userId) {
    const user = await User.findById(userId);

    if (!user) {
      throw new Error("User not found");
    }

    await user.softDelete();
    return { message: "User deleted successfully" };
  }

  static async updateLoyaltyPoints(userId, points, action = "add") {
    const user = await User.findById(userId);

    if (!user) {
      throw new Error("User not found");
    }

    const oldMembership = user.membership;

    if (action === "add") {
      await user.updateLoyaltyPoints(points);
    } else if (action === "redeem") {
      if (user.loyaltyPoints < points) {
        throw new Error("Insufficient loyalty points");
      }
      await user.updateLoyaltyPoints(-points);
    }

    // Send notification if membership changed
    if (oldMembership !== user.membership) {
      await NotificationService.sendMembershipUpgradeEmail(
        user,
        user.membership,
      );
    }

    return user;
  }

  static async updateMembership(userId, membership) {
    const user = await User.findByIdAndUpdate(
      userId,
      { membership },
      { new: true, runValidators: true },
    ).select("-password");

    if (!user) {
      throw new Error("User not found");
    }

    return user;
  }

  // Mock integration methods for future services
  static async getUserBookings(userId) {
    console.log(`🔗 Fetching mock bookings for user: ${userId}`);
    console.log(
      `📞 Mock call to: ${process.env.BOOKING_SERVICE_URL}/api/bookings/user/${userId}`,
    );

    // Mock response
    return {
      bookings: [
        {
          id: "BOOK001",
          service: "Haircut",
          date: "2024-01-15",
          status: "Completed",
        },
        {
          id: "BOOK002",
          service: "Manicure",
          date: "2024-01-20",
          status: "Confirmed",
        },
      ],
    };
  }

  static async getUserPayments(userId) {
    console.log(`🔗 Fetching mock payment history for user: ${userId}`);
    console.log(
      `📞 Mock call to: ${process.env.PAYMENT_SERVICE_URL}/api/payments/user/${userId}`,
    );

    // Mock response
    return {
      payments: [
        { id: "PAY001", amount: 50, date: "2024-01-15", status: "Completed" },
        { id: "PAY002", amount: 75, date: "2024-01-20", status: "Completed" },
      ],
    };
  }

  static async getUserReviews(userId) {
    console.log(`🔗 Fetching mock reviews for user: ${userId}`);
    console.log(
      `📞 Mock call to: ${process.env.REVIEW_SERVICE_URL}/api/reviews/user/${userId}`,
    );

    // Mock response
    return {
      reviews: [
        {
          id: "REV001",
          rating: 5,
          comment: "Great service!",
          date: "2024-01-15",
        },
        {
          id: "REV002",
          rating: 4,
          comment: "Good experience",
          date: "2024-01-20",
        },
      ],
    };
  }

  static async createStaffUser(staffData) {
    const { name, email, phone, role = "Staff", password } = staffData;

    // Check if user with same email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      throw new Error("User with this email already exists");
    }

    // Check if phone already exists
    const existingPhone = await User.findOne({ phone });
    if (existingPhone) {
      throw new Error("User with this phone number already exists");
    }

    // Use provided password if given, else generate a temporary one
    const usePassword =
      password && typeof password === "string" && password.length >= 6
        ? password
        : Math.random().toString(36).slice(-8);

    // Create the user with Staff role (or Manager if specified)
    const user = new User({
      name,
      email: email.toLowerCase(),
      phone,
      password: usePassword,
      role: role === "Manager" ? "Manager" : "Staff",
      status: "Active",
    });

    await user.save();

    // Return user without password
    const result = user.toObject();
    delete result.password;
    return result;
  }
}

module.exports = UserService;
