const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    date: { type: Date, required: true },
    location: { type: String, required: true },
    price: { type: Number, default: 0 },
    category: { 
        type: String, 
        enum: ['Tech', 'Music', 'Business', 'Workshop', 'Other'], 
        default: 'Other' 
    },
    banner: { type: String }, // Yahan image ka URL aayega
    organizer: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    },
    capacity: { type: Number, required: true },
    ticketsSold: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Event', eventSchema);