import User from "../models/User.js";
import Post from "../models/Post.js";
import Like from "../models/Like.js";
import Comment from "../models/Comment.js";
import Mentor from "../models/MentorInfo.js";


const getAllInfo = async (req , res)=>{
    const { limit = 10 , page = 1 } = req.query;
    const skip = (page-1) * limit;
    try{
        const users = await User.find().skip(skip).limit(limit);
        const posts = await Post.find().skip(skip).limit(limit);
        const likes = await Like.find().skip(skip).limit(limit);
        const comments = await Comment.find().skip(skip).limit(limit);
        const totalUsers = await User.countDocuments();
        const totalPosts = await Post.countDocuments();
        const totalLikes = await Like.countDocuments();
        const totalComments = await Comment.countDocuments();
        const totalMentor = await Mentor.countDocuments();
        const totalMentee = await User.countDocuments({role: "mentee"});

        return res.status(200).json({
            users,
            posts,
            likes,
            comments,
            totalUsers,
            totalPosts,
            totalLikes,
            totalComments ,
            totalMentor,
            totalMentee
        })
    }
    catch(err){
        console.log(err)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}



const adminDeleteContent = async (req , res)=>{
    try{
        const { postId, commentId, likeId, userId } = req.body;
        
        if (postId) {
            await Post.findByIdAndDelete(postId);
        }
        if (commentId) {
            await Comment.findByIdAndDelete(commentId);
        }
        if (likeId) {
            await Like.findByIdAndDelete(likeId);
        }
        if (userId) {
            await User.findByIdAndDelete(userId);
        }
        return res.status(200).json({
            message: "Content deleted successfully"
        })
    }catch(err){
        console.log(err)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}


export {getAllInfo , adminDeleteContent}