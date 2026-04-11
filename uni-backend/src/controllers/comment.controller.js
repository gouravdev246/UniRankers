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
        const limit = parseInt(req.query.limit, 10) || 10;
        const { postid } = req.params
        const PostComm = await Post.findById(postid).populate('comments').limit(limit)
        if (!PostComm) {
            return res.status(404).json({ message: "No Comments" })
        }
        return res.status(302).json({ message: "Comments Found", comments: PostComm })

    } catch (err) {
        console.log("Error in getCommentsbyPost", err)
    }
}

const deleteComment = async (req, res) => {
    try {

        const id = req.query.id
        if (!id) {
            return res.status(404).json({ message: "Comment Not Exsist" })
        }
        const delComm = await Comment.findOneAndDelete(id)
        return res.status(200).json({ message: "Comment Delete SuccessFully", com: delComm })
    } catch (err) {
        console.log("Error in Delete Comment", err)
    }
}
export { deleteComment, getCommentsByPost, addComment }