import Comment from "../models/Comment";
import Post from "../models/Post";
import User from "../models/User";

const addComment = async (req, res) => {
    try {
        const { postid } = req.params
        const { text } = req.body
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({ message: "No token provided, access denied" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select("-password");
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        const Newcomment = await Comment.create({
            postId: postid,
            author: decoded.id,
            text: text
        })
        return res.status(201).json({
            message: "Comment successfully",
            comment: Newcomment

        });



    } catch (err) {
        console.log("Error in comment add", err)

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