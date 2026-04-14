const AuthService = require("../services/authService");

// Normalize and return the user and token at top-level so frontend
// can consume user and token directly (keeps compatibility with existing UI)
const buildAuthResponse = (resObj) => {
  if (!resObj) return { user: null, token: null };
  const user = resObj.user || {};
  // ensure both id and _id exist on the returned user object
  const normalizedUser = Object.assign({}, user, {
    _id: user._id || user.id || null,
    id: user.id || user._id || null,
  });
  return { user: normalizedUser, token: resObj.token || null };
};

const register = async (req, res, next) => {
  try {
    const body = req.body;
    // Get Cloudinary URL from multer if file was uploaded
    const profileImage = req.file ? req.file.path : null;

    const result = await AuthService.registerUser({
      name: body.name,
      email: body.email,
      phone: body.phone,
      password: body.password,
      profileImage: profileImage,
    });
    const { user, token } = buildAuthResponse(result);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user,
      token,
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(400).json({
      success: false,
      message: error.message || "Registration failed",
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await AuthService.loginUser(email, password);
    const { user, token } = buildAuthResponse(result);

    res.status(200).json({
      success: true,
      message: "Login successful",
      user,
      token,
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message,
    });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await AuthService.getProfile(req.user.id);

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        _id: user._id,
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
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

const clerkSignup = async (req, res) => {
  try {
    const { clerkId, email, name, profileImage } = req.body;

    if (!clerkId || !email) {
      return res.status(400).json({
        success: false,
        message: "clerkId and email are required",
      });
    }

    const result = await AuthService.clerkSignup({
      clerkId,
      email,
      name,
      profileImage,
    });

    const { user, token } = buildAuthResponse(result);

    res.status(201).json({
      success: true,
      message: "User registered successfully via Clerk",
      user,
      token,
    });
  } catch (error) {
    console.error("Clerk signup error:", error);
    res.status(400).json({
      success: false,
      message: error.message || "Clerk signup failed",
    });
  }
};

const clerkSignin = async (req, res) => {
  try {
    const { clerkId, email, name, profileImage } = req.body;

    if (!clerkId || !email) {
      return res.status(400).json({
        success: false,
        message: "clerkId and email are required",
      });
    }

    const result = await AuthService.clerkSignin({
      clerkId,
      email,
      name,
      profileImage,
    });

    const { user, token } = buildAuthResponse(result);

    res.status(200).json({
      success: true,
      message: "Signed in successfully via Clerk",
      user,
      token,
    });
  } catch (error) {
    console.error("Clerk signin error:", error);
    res.status(401).json({
      success: false,
      message: error.message || "Clerk signin failed",
    });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  clerkSignup,
  clerkSignin,
};
