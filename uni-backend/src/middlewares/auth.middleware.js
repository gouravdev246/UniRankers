import jwt from 'jsonwebtoken'
import { ENV } from '../config/env.js';
import User from '../models/User.js';



// Verify JWT from cookie or Authorization header
// Attach user object to req.user
// Export: authenticate, optionalAuth




const authenticate = async (req, res, next) => {
    try {
        const token = req.cookies.token ;

        if (!token) {
            return res.status(401).json({ message: "No token provided, access denied" });
        }

        const decoded = jwt.verify(token, ENV.JWT_SECRET);

        const user = await User.findById(decoded.id).select("-password");
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        req.user = user;
        next();
    } catch (error) {
        console.error("Auth Middleware Error:", error.message);
        return res.status(401).json({ message: "Invalid or expired token" });
    }
};

export { authenticate }
