import User from "../models/User.js";
import Post from "../models/Post.js";


const getUserById = async (req , res)=>{

    try {
        const {id} = req.params
        const user = await User.findById(id).select("-password")
        const post = await Post.find({author : id})
        
        if(!user){
            return res.status(404).json({success:false , message:"User not found"})
        }
        return res.status(200).json({success:true , message:"User found" , data:{user , post}})

    } catch (error) {
        return res.status(500).json({success:false , message:"Internal server error"})
    }

}

export {getUserById}

