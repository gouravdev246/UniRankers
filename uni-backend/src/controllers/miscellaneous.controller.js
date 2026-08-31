import Community from "../models/Community.js";
import Post from "../models/Post.js";
import Report from "../models/report.js";
import FeedBack from "../models/FeedBack.js";



const reportUser = async (req, res) => {
    try {
        const { reportedUser, content, reportType } = req.body;
        const reporterID = req.user._id || req.user.id;

        if (!reporterID) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        // 1. Extract Post ID if present in content
        const extractID = content.match(/[0-9a-fA-F]{24}/g);
        const postId = extractID ? extractID[0] : null;

        // 2. Prevent duplicate reports from the same user on the same post
        if (postId) {
            const alreadyReported = await Report.findOne({
                reporter: reporterID,
                content: { $regex: postId }
            });
            if (alreadyReported) {
                return res.status(400).json({ message: "You already reported this post" });
            }
        } else {
            // General user report duplicate check
            const alreadyReported = await Report.findOne({
                reporter: reporterID,
                reportedUser,
                reportType
            });
            if (alreadyReported) {
                return res.status(400).json({ message: "You already reported this user for this reason" });
            }
        }

        // 3. Save the new report
        const report = new Report({
            reporter: reporterID,
            reportedUser,
            content,
            reportType
        });
        await report.save();

        // 4. If it's a post report, check the total report count for this post
        if (postId) {
            const totalReports = await Report.countDocuments({
                content: { $regex: postId }
            });

            console.log(`Post ${postId} has been reported ${totalReports} times.`);

            if (totalReports >= 10) {
                console.log(`Threshold reached. Deleting post ${postId} and its reports.`);
                
                let deleted = false;
                if (content.includes("Community Post")) {
                    await Community.findByIdAndDelete(postId);
                    deleted = true;
                } else if (content.includes("Post ID")) {
                    await Post.findByIdAndDelete(postId);
                    deleted = true;
                }

                if (deleted) {
                    // Delete all reports associated with this post
                    await Report.deleteMany({
                        content: { $regex: postId }
                    });
                    return res.status(200).json({
                        success: true,
                        message: "Post has been automatically deleted due to receiving 10 or more reports."
                    });
                }
            }
        }

        return res.status(200).json({ success: true, message: "User reported successfully" });
    } catch (error) {
        console.error("Report User Error:", error);
        return res.status(500).json({ message: "Failed to report user", error: error.message });
    }
};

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


const giveFeedBack = async (req , res) => {
    try{
        const {feedback} = req.body;
        const authorID = req.user.id;
        if(!feedback){
            return res.status(400).json({message : "Feedback is required"});
        }
        const newFeedback = new FeedBack({
            author : authorID,
            feedback
        })
        await newFeedback.save();
        return res.status(200).json({success : true , message : "Feedback given successfully"});
    }catch(err){
        console.error(err);
        return res.status(500).json({message : "Failed to give feedback"});
    }
}

export {reportUser , getAllReports , giveFeedBack}