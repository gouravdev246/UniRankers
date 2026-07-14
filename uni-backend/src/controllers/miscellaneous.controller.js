import Report from "../models/report.js";


const reportUser = async (req , res)=>{
    try {
        const {reportedUser , content , reportType} = req.body;
        const reporter = req.user._id || req.user.id;
        const report = new Report({
            reporter,
            reportedUser,
            content,
            reportType
        });
        await report.save();
        return res.status(200).json({success : true , message : "User reported successfully"});
    } catch (error) {
        console.error(error);
        return res.status(500).json({message : "Failed to report user"});
    }
}

const getAllReports = async (req , res)=>{
    try{
        if(req.user.role !== "admin"){
            return res.status(403).json({message : "Unauthorized"});
        }
        const reports = await Report.find().populate("reporter" , "_id name username email").populate("reportedUser" , "_id name username email");
        return res.status(200).json({success : true , data : reports});
    }catch(err){
        console.error(err);
        return res.status(500).json({message : "Failed to fetch reports"});
    }
}


export {reportUser , getAllReports}