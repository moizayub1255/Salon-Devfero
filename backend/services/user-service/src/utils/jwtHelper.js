const jwt = require("jsonwebtoken");

const generateToken = (userId, userRole = null) => {
  const payload = { userId };
  // Include role in JWT if provided, for better stateless verification
  if (userRole) {
    payload.role = userRole;
  }
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

const decodeToken = (token) => {
  return jwt.decode(token);
};

module.exports = {
  generateToken,
  verifyToken,
  decodeToken,
};
