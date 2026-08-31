import Post from "../models/Post.js";
import User from "../models/User.js";
import Like from "../models/Like.js";
import Comment from "../models/Comment.js";
import { uploadOnCloudinary } from "../services/cloudynary.service.js";
import { updateAndSaveScore } from "../services/ranking.service.js";
import redis from "../config/redis.js"

const createPost = async (req, res) => {
    try {
        const { description, category } = req.body;

        // 1. Validation
        if (!description) {
            return res.status(400).json({
                success: false,
                message: "Description is required"
            });
        }

        // Handle multiple images from Cloudinary via req.files
        let imageLocalPath = [];
        if (req.files && req.files.length > 0) {
            imageLocalPath = req.files.map(file => file.path);
        }

        if (imageLocalPath.length === 0) {
            return res.status(400).json({ message: "Please upload at least one image" });
        }

        // 3. Upload all images to Cloudinary
        const uploadPromises = imageLocalPath.map(path => uploadOnCloudinary(path));
        const cloudinaryResponses = await Promise.all(uploadPromises);

        // Filter out any failed uploads and get URLs
        const imageUrls = cloudinaryResponses
            .filter(response => response !== null)
            .map(response => response.url);

        if (imageUrls.length === 0) {
            return res.status(500).json({
                success: false,
                message: "Error while uploading images to Cloudinary"
            });
        }

        // 4. Create Post in Database
        const post = await Post.create({
            description,
            category: category || "post",
            image: imageUrls,
            author: req.user?._id
        });

        // 5. Increment User postCount and update score
        await User.findByIdAndUpdate(req.user?._id, { $inc: { postCount: 1 } });
        await updateAndSaveScore(req.user?._id);

        // Success Response
        return res.status(201).json({
            success: true,
            message: "Post created successfully",
            data: post
        });

    } catch (error) {
        console.error("Create Post Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error while creating post",
            error: error.message
        });
    }
}

const getAllPost = async (req, res) => {
    const page = parseInt(req.query.page, 10) || 1; 
    const limit = parseInt(req.query.limit, 10) || 10; 
    const skipIndex = (page - 1) * limit; 

    try {
        const allPost = await Post.find()
            .sort({ createdAt: -1 })
            .populate('author', 'name profileimage')
            .populate({
                path: 'likes',
                populate: { path: 'user', select: 'name' }
            })
            .populate({
                path: 'comments',
                populate: { path: 'author', select: 'name profileimage' }
            })
            .skip(skipIndex)
            .limit(limit)
            .exec();

        const totalProducts = await Post.countDocuments();
        const totalPages = Math.ceil(totalProducts / limit);

        res.status(200).json({
            totalItems: totalProducts,
            currentPage: page,
            totalPages: totalPages,
            post: allPost
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

const getUserPosts = async (req, res) => {
    const { id: authorId } = req.params;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skipIndex = (page - 1) * limit;

    try {
        if (!authorId) {
            return res.status(400).json({ message: "User ID is required" });
        }

        const posts = await Post.find({ author: authorId })
            .sort({ createdAt: -1 })
            .populate('author', 'name profileimage')
            .populate({
                path: 'likes',
                populate: { path: 'user', select: 'name' }
            })
            .populate({
                path: 'comments',
                populate: { path: 'author', select: 'name profileimage' }
            })
            .skip(skipIndex)
            .limit(limit)
            .exec();

        const totalPosts = await Post.countDocuments({ author: authorId });
        const totalPages = Math.ceil(totalPosts / limit);

        return res.status(200).json({
            totalItems: totalPosts,
            currentPage: page,
            totalPages: totalPages,
            posts: posts
        });

    } catch (err) {
        console.error("Error in getUserPosts:", err);
        return res.status(500).json({ message: err.message });
    }
}

const deletePost = async (req, res) => {
    try {
        const postId = req.params.id;

        const deletedPost = await Post.findByIdAndDelete(postId);

        if (!deletedPost) {
            return res.status(404).json({ message: "Post not found" });
        }

        // Decrement User postCount and update score
        await User.findByIdAndUpdate(deletedPost.author, { $inc: { postCount: -1 } });
        await updateAndSaveScore(deletedPost.author);

        return res.status(200).json({
            success: true,
            message: "Post deleted successfully",
        });

    } catch (err) {
        console.error("Delete Post Controller Error:", err);
        return res.status(500).json({
            success: false,
            message: "Failed to delete post. Please try again later."
        });
    }
};

const editPost = async (req, res) => {
    try {
        const postID = req.params.id;
        const { description } = req.body;
        const editPost = await Post.findById(postID);

        if (!editPost) {
            return res.status(404).json({ message: "Post not found" });
        }
        editPost.description = description;
        const updatePost = await editPost.save();

        res.status(200).json({ message: "Post Update Successfully", post: updatePost });

    } catch (err) {
        console.log("Error in post Update", err);
        res.status(500).json({ message: "Internal server error" });
    }
}

const getPostById = async (req, res) => {
    try {
        const { postId } = req.params;

        const post = await Post.findById(postId).populate("author", "name profileimage");

        if (!post) {
            return res.status(404).json({ success: false, message: "Post not found" });
        }

        res.status(200).json({ success: true, data: post });
    } catch (error) {
        res.status(500).json({ success: false, message: "Invalid Post ID" });
    }
};

export { createPost, getAllPost, getUserPosts, deletePost, editPost , getPostById }