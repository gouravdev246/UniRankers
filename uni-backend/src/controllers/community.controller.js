import Community from "../models/Community.js";


const getAllCommunityPost = async (req , res)=>{
    try{
        const communities = await Community.find().populate("author" , "_id name username email role profileimage");
        return res.status(200).json({success : true , data : communities});
    }catch(err){
        console.error(err);
        return res.status(500).json({message : "Failed to fetch communities"});
    }
}

const createCommunityPost = async (req , res)=>{
    try{
        const {content} = req.body;
        const author = req.user._id || req.user.id;
        const community = new Community({
            author,
            content
        });
        await community.save();
        return res.status(200).json({success : true , message : "Community post created successfully"});
    }catch(err){
        console.error(err);
        return res.status(500).json({message : "Failed to create community post"});
    }
}

const deleteCommunityPost = async (req, res) => {
    try {
        const { id } = req.params;
        const community = await Community.findById(id);
        if (!community) {
            return res.status(404).json({ message: "Community post not found" });
        }
        
        const isAuthor = req.user._id.toString() === community.author.toString();
        const isAdmin = req.user.role === "admin";
        
        if (!isAuthor && !isAdmin) {
            return res.status(403).json({ message: "Unauthorized: You can only delete your own posts" });
        }
        
        await community.deleteOne();
        return res.status(200).json({ success: true, message: "Community post deleted successfully" });
    } catch (err) {
        console.error("deleteCommunityPost Error:", err);
        return res.status(500).json({ message: "Failed to delete community post" });
    }
}

export {deleteCommunityPost , getAllCommunityPost , createCommunityPost}