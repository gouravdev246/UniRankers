import mongoose from "mongoose";

const ReportSchema = new mongoose.Schema({
    reporter : {type : mongoose.Schema.Types.ObjectId , ref : "User"},
    reportedUser : {type : mongoose.Schema.Types.ObjectId , ref : "User"},
    content : {type : String },
    reportType : {type : String },
    count : {type : Number , default : 1}
}, {timestamps : true})  

export default mongoose.model("Report", ReportSchema);