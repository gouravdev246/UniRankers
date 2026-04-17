// Check req.user.role against allowed roles
// Export: authorize('admin', 'mentor')


import jwt from 'jsonwebtoken'
import { ENV } from '../config/env.js';
import User from '../models/User.js';
import Post from '../models/Post.js';





const roleValidate = async (req, res, next) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({ message: "No token provided, access denied" });
        }

        const decoded = jwt.verify(token, ENV.JWT_SECRET);

        const user = await User.findById(decoded.id).select("-password");
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        if (user.role != 'admin' || user.role != 'mentor') {

            return res.status(401).json({ message: "Mentor And Admin Can access this " })
        }
        req.user = user
        next();
    } catch (error) {
        console.error("Auth Middleware Error:", error.message);
        return res.status(401).json({ message: "Invalid or expired token" });
    }
};


const deletePostAuthMiddleware = async (req, res, next) => {
    try {
        
        const postId = req.params.id || req.body.id;  

        if (!postId) {
            return res.status(400).json({ message: "Post ID is required" });
        }

        const token = req.cookies.token;
        if (!token) {
            return res.status(401).json({ message: "No token provided" });
        }

        const decoded = jwt.verify(token, ENV.JWT_SECRET);
        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            return res.status(401).json({ message: "Invalid user" });
        }

        
        const post = await Post.findById(postId).select("author");   // Only need author for this check

        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }

        
        const isAuthor = String(post.author) === String(user._id);
        const isAdmin = user.role === "admin"; 
        if (isAuthor || isAdmin) {
            req.user = user;
            req.post = post;   
            return next();     
        } else {
            return res.status(403).json({ 
                message: "You are not authorized to delete this post. Only the author or an admin can delete it." 
            });
        }

    } catch (err) {
        console.error("Delete Post Authorization Middleware Error:", err);
        return res.status(500).json({ message: "Internal server error" });
    }
};


export  {roleValidate , deletePostAuthMiddleware} 
