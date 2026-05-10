const express = require('express');
const router = express.Router();
const { bookEvent, getMyBookings } = require('../controllers/bookingController');
const { protect } = require('../middlewares/authMiddleware');

// Route for booking
router.post('/book', protect, bookEvent);

// Route for getting user bookings
router.get('/my-bookings', protect, getMyBookings);

module.exports = router;