import mongoose from "mongoose";


const CommunitySchema = new mongoose.Schema({
    author : { type : mongoose.Schema.Types.ObjectId , ref : "User"} ,
    content : {type : String , required : true } ,
},{timestamps : true})


export default mongoose.model("Community" , CommunitySchema)

