const express = require('express');
const { register, login } = require('../controllers/authController');
const router = express.Router();

router.post('/register', register);
router.post('/login', login);

module.exports = router;

const { protect, authorize } = require('../middlewares/authMiddleware');

// Ye route sirf wahi dekh payega jo Login hai AUR jiska role 'organizer' hai
router.get('/organizer-data', protect, authorize('organizer'), (req, res) => {
    res.json({ message: "Welcome Organizer! This is your secret data." });
});