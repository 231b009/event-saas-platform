const express = require('express');
const router = express.Router();

// 1. Sabhi controllers ko ek saath import karein
const { 
    createEvent, 
    getAllEvents, 
    getEventById,
    getOrganizerDashboard // Isko bhi yahi import karein
} = require('../controllers/eventController');

// Middlewares
const { protect } = require('../middlewares/authMiddleware'); 
const upload = require('../config/cloudinary'); 

// --- ROUTES KA ORDER SABSE ZAROORI HAI ---

// A. Pehle static/specific routes
router.get('/', getAllEvents);
router.get('/organizer-stats', protect, getOrganizerDashboard); // ✅ AB YE SAHI JAGAH HAI

// B. Dynamic routes (:id) hamesha NICHE honi chahiye
router.get('/:id', getEventById); 

// C. Protected POST routes
router.post('/create', protect, upload.single('banner'), createEvent);

module.exports = router;