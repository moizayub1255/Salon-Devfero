const User = require("../models/User");
const { generateToken } = require("../utils/jwtHelper");
const NotificationService = require("../utils/sendNotification");

const CLERK_SECRET_KEY = process.env.CLERK_SECRET_KEY;
const CLERK_API_BASE = "https://api.clerk.dev/v1";

const getFetch = () => {
  if (typeof fetch !== "undefined") {
    return fetch;
  }

  try {
    return require("node-fetch");
  } catch (error) {
    throw new Error(
      "Fetch is unavailable in this Node environment. Install node-fetch or run on Node 18+.",
    );
  }
};

const buildNameParts = (name = "") => {
  const parts = name.trim().split(" ").filter(Boolean);
  return {
    firstName: parts.shift() || "",
    lastName: parts.join(" ") || "",
  };
};

class AuthService {
  static async registerUser(userData) {
    const { name, email, phone, password, role, profileImage } = userData;

    // Normalize email before saving
    const normalizedEmail =
      typeof email === "string" ? email.toLowerCase().trim() : email;

    // Build query for existing user - only check phone if it's provided
    const query = { email: normalizedEmail };
    if (phone && phone.trim()) {
      query.$or = [{ email: normalizedEmail }, { phone: phone.trim() }];
    }

    // Check if user already exists
    const existingUser = await User.findOne(query);

    if (existingUser) {
      throw new Error("User with this email or phone already exists");
    }

    // Create user
    const user = await User.create({
      name,
      email: normalizedEmail,
      phone,
      password,
      profileImage: profileImage || null,
      role: role || "Customer",
    });

    // If possible, create a Clerk account for this user so Clerk sign-in
    // can authenticate the same email/password from the single Clerk form.
    const clerkUser = await AuthService.createClerkUser(
      normalizedEmail,
      password,
      name,
    );

    if (clerkUser && clerkUser.id) {
      user.clerkId = clerkUser.id;
      await user.save();
    }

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

  static async findClerkUserByEmail(email) {
    if (!CLERK_SECRET_KEY) return null;

    const fetchApi = getFetch();
    const url = `${CLERK_API_BASE}/users?email_address=${encodeURIComponent(
      email,
    )}`;

    const response = await fetchApi(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${CLERK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      return null;
    }

    const result = await response.json();
    if (Array.isArray(result) && result.length > 0) {
      return result[0];
    }

    return null;
  }

  static async createClerkUser(email, password, name) {
    if (!CLERK_SECRET_KEY) return null;
    if (!email || !password) return null;

    const fetchApi = getFetch();
    const { firstName, lastName } = buildNameParts(name);

    const body = {
      email_address: [email],
      password,
      first_name: firstName || "",
      last_name: lastName || "",
    };

    try {
      const response = await fetchApi(`${CLERK_API_BASE}/users`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${CLERK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        return await response.json();
      }

      if (response.status === 409) {
        return await AuthService.findClerkUserByEmail(email);
      }

      console.warn(
        "Clerk user creation failed:",
        response.status,
        await response.text(),
      );
      return null;
    } catch (error) {
      console.warn("Clerk user creation error:", error);
      return await AuthService.findClerkUserByEmail(email);
    }
  }

  static async loginUser(email, password) {
    const normalizedEmail =
      typeof email === "string" ? email.toLowerCase().trim() : email;
    const user = await User.findOne({
      email: normalizedEmail,
      status: "Active",
    }).select("+password");

    if (!user || !(await user.matchPassword(password))) {
      throw new Error("Invalid email or password");
    }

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

  // Clerk signup - creates or updates user from Clerk
  static async clerkSignup(clerkData) {
    const { clerkId, email, name, profileImage } = clerkData;

    if (!email) {
      throw new Error("Email is required for Clerk signup");
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if user already exists (by clerkId or email)
    let user = await User.findOne({
      $or: [{ clerkId }, { email: normalizedEmail }],
    });

    if (user) {
      // Update existing user with Clerk data
      if (!user.clerkId) {
        user.clerkId = clerkId;
      }
      user.name = name || user.name;
      user.profileImage = profileImage || user.profileImage;
      user.status = "Active";
      await user.save();
    } else {
      // Create new user from Clerk data
      user = await User.create({
        clerkId,
        name,
        email: normalizedEmail,
        profileImage: profileImage || null,
        role: "Customer",
        status: "Active",
      });

      // Send welcome notification
      try {
        await NotificationService.sendWelcomeEmail(user);
      } catch (notifError) {
        console.warn("Warning: Could not send welcome email:", notifError);
        // Don't fail if notification fails
      }
    }

    // Generate token
    const token = generateToken(user._id, user.role);

    return {
      user: {
        _id: user._id,
        id: user._id,
        clerkId: user.clerkId,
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

  // Clerk signin - finds or creates user from Clerk
  static async clerkSignin(clerkData) {
    const { clerkId, email, name, profileImage } = clerkData;

    if (!email) {
      throw new Error("Email is required for Clerk signin");
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Find user by clerkId or email
    let user = await User.findOne({
      $or: [{ clerkId }, { email: normalizedEmail }],
    });

    if (!user) {
      // Create user if doesn't exist
      user = await User.create({
        clerkId,
        name,
        email: normalizedEmail,
        profileImage: profileImage || null,
        role: "Customer",
        status: "Active",
      });

      // Send welcome notification
      try {
        await NotificationService.sendWelcomeEmail(user);
      } catch (notifError) {
        console.warn("Warning: Could not send welcome email:", notifError);
        // Don't fail if notification fails
      }
    } else {
      // Update user with latest Clerk data
      if (!user.clerkId) {
        user.clerkId = clerkId;
      }
      user.name = name || user.name;
      user.profileImage = profileImage || user.profileImage;
      user.status = "Active";
      await user.save();
    }

    // Generate token
    const token = generateToken(user._id, user.role);

    return {
      user: {
        _id: user._id,
        id: user._id,
        clerkId: user.clerkId,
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
}

module.exports = AuthService;
