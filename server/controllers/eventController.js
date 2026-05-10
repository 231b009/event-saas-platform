const Event = require('../models/Event');
const Booking = require('../models/Booking');
//const Event = require('../models/Event');

// 1. Create Event Logic
exports.createEvent = async (req, res) => {
    try {
        console.log("Body received:", req.body); 
        
        const { title, description, date, location, price, category, capacity } = req.body;

        // 1. Description Fix: Agar khali hai toh default text bhejein (kyunki schema mein required: true hai)
        const finalDescription = description && description.trim() !== "" 
            ? description 
            : `Event description for ${title}`;

        // 2. Category Fix: Agar bheji gayi category enum mein nahi hai, toh 'Other' use karein
        const allowedCategories = ['Tech', 'Music', 'Business', 'Workshop', 'Other'];
        const finalCategory = allowedCategories.includes(category) ? category : 'Other';

        // 3. Image URL
        const bannerUrl = req.file ? req.file.path : ""; 

        const event = await Event.create({
            title,
            description: finalDescription,
            date,
            location,
            price: Number(price) || 0,
            category: finalCategory,
            capacity: Number(capacity) || 50, // Schema mein required hai, isliye default 50 rakha hai
            banner: bannerUrl,
            organizer: req.user._id || req.user.id 
        });

        console.log("✅ Event Successfully Saved to MongoDB!");
        res.status(201).json({ success: true, event });

    } catch (error) {
        console.error("❌ DB Save Error:", error.message);
        res.status(400).json({ success: false, message: error.message });
    }
};
// 2. Get All Events Logic
exports.getAllEvents = async (req, res) => {
    try {
        const { search, category } = req.query;
        let query = {};

        // Title mein search karne ke liye (Case-insensitive)
        if (search) {
            query.title = { $regex: search, $options: 'i' };
        }

        // Category filter (Agar 'All' nahi hai toh)
        if (category && category !== 'All') {
            query.category = category;
        }

        const events = await Event.find(query)
            .populate('organizer', 'name email')
            .sort({ date: 1 }); // Naye events pehle dikhenge

        res.status(200).json(events);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
// 3. Get Single Event by ID
exports.getEventById = async (req, res) => {
    try {
        // ID ke basis par event dhundna aur organizer ka naam/email bhi saath laana
        const event = await Event.findById(req.params.id).populate('organizer', 'name email');
        
        if (!event) {
            return res.status(404).json({ message: "Event nahi mila bhai!" });
        }
        
        res.status(200).json(event);
    } catch (error) {
        console.error("❌ Fetch ID Error:", error.message);
        res.status(500).json({ message: "Invalid ID format ya server error" });
    }
};
exports.getOrganizerDashboard = async (req, res) => {
    try {
        // ID check karein: req.user._id ya req.user.id
        const userId = req.user._id || req.user.id;

        // 🔥 FIX: 'createdBy' ki jagah 'organizer' use karein
        const events = await Event.find({ organizer: userId });

        const stats = await Promise.all(events.map(async (event) => {
            const totalBookings = await Booking.countDocuments({ event: event._id });
            return {
                _id: event._id,
                title: event.title,
                price: event.price,
                totalBookings,
                totalRevenue: totalBookings * (event.price || 0),
                date: event.date
            };
        }));

        res.status(200).json(stats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};