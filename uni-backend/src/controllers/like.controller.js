import Post from "../models/Post.js";
import Like from "../models/Like.js";
import { createNotification } from "../services/notification.service.js";

/**
 * Toggle Like: Add a like strictly if not present, remove if it is.
 * Updates both the Like collection and the Post.likes array.
 */
const toggleLike = async (req, res) => {
    try {
        const { postId } = req.params;
        const userId = req.user?._id;

        if (!postId) {
            return res.status(400).json({ success: false, message: "Post ID is required" });
        }

        // 1. Check if the post exists
        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ success: false, message: "Post not found" });
        }

        // 2. Check if user already liked the post
        const existingLike = await Like.findOne({ postId, user: userId });

        if (existingLike) {
            // REMOVE LIKE
            await Like.findByIdAndDelete(existingLike._id);
            
            // Update Post.likes array
            await Post.findByIdAndUpdate(postId, {
                $pull: { likes: existingLike._id }
            });

            return res.status(200).json({ 
                success: true, 
                message: "Like removed", 
                isLiked: false 
            });
        } else {
            // ADD LIKE
            const newLike = await Like.create({ postId, user: userId });
            
            // Update Post.likes array
            await Post.findByIdAndUpdate(postId, {
                $addToSet: { likes: newLike._id }
            });

            // Notify post author
            await createNotification({
                recipient: post.author,
                sender: userId,
                type: 'like',
                relatedId: post._id,
                message: `${req.user.name} liked your post`
            });

            return res.status(201).json({ 
                success: true, 
                message: "Like added", 
                isLiked: true,
                like: newLike
            });
        }

    } catch (error) {
        console.error("Toggle Like Error:", error);
        return res.status(500).json({ 
            success: false, 
            message: "Internal Server Error while toggling like" 
        });
    }
};

/**
 * Get all likes for a specific post with user details
 */
const getLikesByPost = async (req, res) => {
    try {
        const { postId } = req.params;

        if (!postId) {
            return res.status(400).json({ success: false, message: "Post ID is required" });
        }

        // Find likes and populate user info
        const likes = await Like.find({ postId })
            .populate('user', 'name profileimage university')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: likes.length,
            data: likes
        });

    } catch (error) {
        console.error("Get Likes Error:", error);
        return res.status(500).json({ 
            success: false, 
            message: "Internal Server Error while fetching likes" 
        });
    }
};

export { toggleLike, getLikesByPost };