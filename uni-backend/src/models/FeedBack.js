import mongoose from "mongoose";


const FeedBackSchema = new mongoose.Schema({
    author : { type : mongoose.Schema.Types.ObjectId , ref : "User"} ,
    feedback : {type : String , required : true } ,
},{timestamps : true})


export default mongoose.model("FeedBack" , FeedBackSchema)

