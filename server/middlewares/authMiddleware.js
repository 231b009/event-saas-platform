const jwt = require('jsonwebtoken');
const User = require('../models/User'); // 👈 User model import karein

exports.protect = async (req, res, next) => {
    let token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: "Not authorized, please login" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // 🔥 FIX: Database se user fetch karein taaki email/name mil sake
        req.user = await User.findById(decoded.id).select('-password');

        if (!req.user) {
            return res.status(401).json({ message: "User not found" });
        }

        next();
    } catch (error) {
        res.status(401).json({ message: "Token failed" });
    }
};

exports.authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ 
                message: `Role (${req.user.role}) is not allowed to access this resource` 
            });
        }
        next();
    };
};