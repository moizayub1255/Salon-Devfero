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

  static async updateUser(userId, updateData) {
    const allowedUpdates = ["name", "email", "phone", "role", "staffId"];
    const updates = {};

    Object.keys(updateData).forEach((key) => {
      if (allowedUpdates.includes(key)) {
        updates[key] = updateData[key];
      }
    });

    const user = await User.findByIdAndUpdate(userId, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!user) {
      throw new Error("User not found");
    }

    return user;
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
        user.membership
      );
    }

    return user;
  }

  static async updateMembership(userId, membership) {
    const user = await User.findByIdAndUpdate(
      userId,
      { membership },
      { new: true, runValidators: true }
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
      `📞 Mock call to: ${process.env.BOOKING_SERVICE_URL}/api/bookings/user/${userId}`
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
      `📞 Mock call to: ${process.env.PAYMENT_SERVICE_URL}/api/payments/user/${userId}`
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
      `📞 Mock call to: ${process.env.REVIEW_SERVICE_URL}/api/reviews/user/${userId}`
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
}

module.exports = UserService;
