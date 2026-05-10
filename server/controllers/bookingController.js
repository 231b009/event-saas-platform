const Booking = require('../models/Booking');
const Event = require('../models/Event'); // Email mein event ka naam dikhane ke liye
const sendEmail = require('../utils/sendEmail'); // Email utility import ki

// 1. New Booking with Duplicate Check & Email Notification
exports.bookEvent = async (req, res) => {
    try {
        console.log("User Info from Request:", req.user);
        const { eventId } = req.body;
        const userId = req.user._id || req.user.id;

        // 1. Check karo ki kya booking pehle se exist karti hai
        const existingBooking = await Booking.findOne({ 
            user: userId, 
            event: eventId 
        });

        if (existingBooking) {
            return res.status(400).json({ 
                success: false, 
                message: "Aapne ye ticket pehle hi book kar liya hai! Check your dashboard." 
            });
        }

        // 2. Event ki details nikalein (Mail mein Title/Date dikhane ke liye)
        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ message: "Event nahi mila!" });
        }

        // 3. Nayi booking banao
        const booking = await Booking.create({
            user: userId,
            event: eventId
        });

        // 4. 🔥 SEND CONFIRMATION EMAIL
        const emailMessage = `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; border: 1px solid #f1f5f9; border-radius: 24px; padding: 40px; color: #1e293b;">
                <h1 style="color: #2563eb; font-size: 28px; font-weight: 800; margin-bottom: 8px;">Booking Confirmed! 🎉</h1>
                <p style="font-size: 16px; color: #64748b;">Hi <b>${req.user.name}</b>, your seat is reserved.</p>
                
                <div style="background-color: #f8fafc; border-radius: 16px; padding: 24px; margin: 32px 0;">
                    <p style="margin: 0; font-size: 12px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">Event Details</p>
                    <h2 style="margin: 8px 0; color: #0f172a;">${event.title}</h2>
                    <p style="margin: 4px 0; color: #475569;">📍 ${event.location}</p>
                    <p style="margin: 4px 0; color: #475569;">📅 ${new Date(event.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>

                <p style="font-size: 14px; line-height: 1.6;">You can download your official PDF ticket from your <b>My Bookings</b> dashboard on EventSaas.</p>
                
                <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #f1f5f9; text-align: center;">
                    <p style="font-size: 11px; color: #cbd5e1; text-transform: uppercase; letter-spacing: 2px; font-weight: 700;">Verified by EventSaas Platform</p>
                </div>
            </div>
        `;

        try {
            await sendEmail({
                email: req.user.email,
                subject: `Ticket Confirmed: ${event.title}`,
                message: emailMessage
            });
        } catch (emailErr) {
            console.error("Email Sending Failed:", emailErr.message);
            // Booking toh ho gayi hai, toh hum response bhej sakte hain even if email fails
        }

        res.status(201).json({ 
            success: true, 
            message: "🎉 Ticket Booked & Confirmation Email Sent!", 
            booking 
        });

    } catch (error) {
        console.error("Booking Error:", error.message);
        res.status(500).json({ message: error.message });
    }
};

// 2. Get User Bookings
exports.getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ 
            user: req.user._id || req.user.id 
        }).populate('event');
        
        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/* const Booking = require('../models/Booking');
const User = require('../models/User');

exports.bookEvent=async (req,res)=>{
       try{
        const { eventId } = req.body;

        // Check karein ki user ne pehle se toh book nahi kiya?
        const existingBooking = await Booking.findOne({ user: req.user._id, event: eventId });
        if (existingBooking) {
            return res.status(400).json({ message: "Aapne ye event pehle hi book kar liya hai!" });
        }
        const booking = await Booking.create({
            user: req.user._id,
            event: eventId

        });
        res.status(201).json({ success: true, message: "🎟️ Ticket Booked Successfully!", booking });

       }catch(error){
        res.status(500).json({ message: error.message });

       }
exports.getMyBookings = async (req, res) => {
        try {
            const bookings = await Booking.find({ user: req.user._id }).populate('event');
            res.status(200).json(bookings);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    };
}; */