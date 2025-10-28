const express = require('express');
const { register, login, getProfile } = require('../controllers/authController');
const { validateRegistration, validateLogin } = require('../middleware/validateUser');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', validateRegistration, register);
router.post('/login', validateLogin, login);
router.get('/profile', protect, getProfile);

module.exports = router;