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

const register = async (req, res) => {
  try {
    const result = await AuthService.registerUser(req.body);
    const { user, token } = buildAuthResponse(result);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user,
      token,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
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
      user,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  register,
  login,
  getProfile,
};
