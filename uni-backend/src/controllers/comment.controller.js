import Comment from "../models/Comment.js";
import Post from "../models/Post.js";
import User from "../models/User.js";
import { createNotification } from "../services/notification.service.js";

const addComment = async (req, res) => {
    try {
        const { postid } = req.params;
        const { text } = req.body;
        const userId = req.user?._id;

        if (!text) {
            return res.status(400).json({ success: false, message: "Comment text is required" });
        }

        const post = await Post.findById(postid);
        if (!post) {
            return res.status(404).json({ success: false, message: "Post not found" });
        }

        const newComment = await Comment.create({
            postId: postid,
            author: userId,
            text: text
        });

        // Add reference to post
        await Post.findByIdAndUpdate(postid, {
            $push: { comments: newComment._id }
        });

        // Notify post author
        await createNotification({
            recipient: post.author,
            sender: userId,
            type: 'comment',
            relatedId: post._id,
            message: `${req.user.name} commented on your post: "${text.substring(0, 20)}..."`
        });

        return res.status(201).json({
            success: true,
            message: "Comment added successfully",
            comment: newComment
        });

    } catch (err) {
        console.error("Error in addComment:", err);
        return res.status(500).json({ success: false, message: err.message });
    }
}

const getCommentsByPost = async (req, res) => {
    try {
        const { postid } = req.params;

        // Check if post exists
        const post = await Post.findById(postid);
        if (!post) {
            return res.status(404).json({ success: false, message: "Post not found" });
        }

        // Find comments and populate author info
        const comments = await Comment.find({ postId: postid })
            .populate('author', 'name profileimage university')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: comments.length,
            comments
        });

    } catch (err) {
        console.error("Error in getCommentsByPost:", err);
        return res.status(500).json({ success: false, message: "Internal Server Error while fetching comments" });
    }
}

const deleteComment = async (req, res) => {
    try {
        const { commentId } = req.params;
        const userId = req.user._id;

        const comment = await Comment.findById(commentId);
        if (!comment) {
            return res.status(404).json({ success: false, message: "Comment not found" });
        }

        // Check if the user is the author of the comment
        if (comment.author.toString() !== userId.toString()) {
            return res.status(403).json({ success: false, message: "Unauthorized: You can only delete your own comments" });
        }

        // Delete the comment
        await Comment.findByIdAndDelete(commentId);

        // Remove the comment reference from the Post document
        await Post.findByIdAndUpdate(comment.postId, {
            $pull: { comments: commentId }
        });

        return res.status(200).json({ 
            success: true, 
            message: "Comment deleted successfully" 
        });

    } catch (err) {
        console.error("Error in deleteComment:", err);
        return res.status(500).json({ success: false, message: "Internal Server Error while deleting comment" });
    }
}
export { deleteComment, getCommentsByPost, addComment }