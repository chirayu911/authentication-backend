const express = require('express');
const router = express.Router();
const { signup, login, logout } = require('../controllers/authController');
const { requireAuth } = require('../middleware/authMiddleware');

router.post('/signup', signup);
router.post('/login', login);
router.post('/logout', logout);

// This route allows the React frontend to check if the cookie is still valid on refresh
router.get('/check-auth', requireAuth, (req, res) => {
    // If execution reaches here, middleware passed, so user is logged in
    res.status(200).json({ success: true, user: req.user });
});

module.exports = router;