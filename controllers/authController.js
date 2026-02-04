const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Helper for consistent cookie responses
const sendAuthResponse = (user, statusCode, res) => {
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });

    const cookieOptions = {
        expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 Day
        httpOnly: true,
        secure: false, // Set to true only if using HTTPS
        sameSite: 'lax'
    };

    res.status(statusCode)
       .cookie('jwt', token, cookieOptions)
       .json({ success: true, user: { id: user._id, email: user.email } });
};

exports.signup = async (req, res) => {
    try {
        const { email, password } = req.body;
        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        // Create user
        const user = await User.create({ email, password: hashedPassword });
        sendAuthResponse(user, 201, res);
    } catch (err) {
        // Handle duplicate email error (Code 11000)
        if (err.code === 11000) {
            return res.status(400).json({ success: false, message: "Email already in use" });
        }
        res.status(400).json({ success: false, message: err.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (user && (await bcrypt.compare(password, user.password))) {
            return sendAuthResponse(user, 200, res);
        }
        res.status(401).json({ success: false, message: "Invalid credentials" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// NEW: Logout Function
exports.logout = (req, res) => {
    res.cookie('jwt', '', { 
        httpOnly: true, 
        expires: new Date(0) // Expire immediately
    });
    res.status(200).json({ success: true, message: "Logged out" });
};