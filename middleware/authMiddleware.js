const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Optional: If you populate user details

const requireAuth = (req, res, next) => {
  const token = req.cookies.jwt;

  // Check if token exists
  if (!token) {
    return res.status(401).json({ success: false, message: "Access Denied. No token provided." });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next(); // <--- Move to the next function (the route handler)
  } catch (err) {
    res.status(400).json({ success: false, message: "Invalid Token" });
  }
};

// IMPORTANT: Must be exported as an object
module.exports = { requireAuth };