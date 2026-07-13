import MentorInfo from "../models/MentorInfo.js";
import Mentorship from "../models/Mentorship.js";
import User from "../models/User.js";

// Fetch all mentor profiles and populate associated user details
const getAllMentor = async (req, res) => {
    try {
        const mentors = await MentorInfo.find().populate("userId", "name email department semester year profileimage");
        return res.status(200).json({
            success: true,
            data: mentors
        });
    } catch (error) {
        console.error("getAllMentor Error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Fetch a single mentor profile by associated User ID
const getMetorById = async (req, res) => {
    try {
        const mentor = await MentorInfo.findOne({ userId: req.params.id }).populate("userId", "-password");
        if (!mentor) {
            return res.status(404).json({
                success: false,
                message: "Mentor profile not found"
            });
        }
        return res.status(200).json({
            success: true,
            data: mentor
        });
    } catch (error) {
        console.error("getMetorById Error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Fetch mentorship requests where the logged-in user is the mentor
const mentorDashboard = async (req, res) => {
    try {
        if (!req.user || !req.user._id) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }
        const mentorships = await Mentorship.find({ mentor: req.user._id }).populate("mentee", "name email department semester year profileimage");
        return res.status(200).json({
            success: true,
            data: mentorships
        });
    } catch (error) {
        console.error("mentorDashboard Error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Create or update a mentor's own profile info
const mentorProfile = async (req, res) => {
    try {
        const {
            expertise,
            yearsOfExperience,
            languagesSpoken,
            modeOfMentorship,
            availability,
            reasonForMentoring,
            socialLinks,
            bio,
            price
        } = req.body;

        let mentor = await MentorInfo.findOne({ userId: req.user._id });
        if (!mentor) {
            // Create profile for first-time mentor setup
            mentor = new MentorInfo({
                userId: req.user._id,
                expertise: expertise || [],
                yearsOfExperience: yearsOfExperience || 0,
                languagesSpoken: languagesSpoken || ["English"],
                modeOfMentorship: modeOfMentorship || ["Online"],
                availability: availability || [],
                reasonForMentoring: reasonForMentoring || "",
                socialLinks: socialLinks || [],
                bio: bio || "",
                price: price || 0
            });
        } else {
            // Update existing profile details
            mentor.expertise = expertise !== undefined ? expertise : mentor.expertise;
            mentor.yearsOfExperience = yearsOfExperience !== undefined ? yearsOfExperience : mentor.yearsOfExperience;
            mentor.languagesSpoken = languagesSpoken !== undefined ? languagesSpoken : mentor.languagesSpoken;
            mentor.modeOfMentorship = modeOfMentorship !== undefined ? modeOfMentorship : mentor.modeOfMentorship;
            mentor.availability = availability !== undefined ? availability : mentor.availability;
            mentor.reasonForMentoring = reasonForMentoring !== undefined ? reasonForMentoring : mentor.reasonForMentoring;
            mentor.socialLinks = socialLinks !== undefined ? socialLinks : mentor.socialLinks;
            mentor.bio = bio !== undefined ? bio : mentor.bio;
            mentor.price = price !== undefined ? price : mentor.price;
        }

        const updateMentor = await mentor.save();
        return res.status(200).json({
            success: true,
            data: updateMentor
        });
    } catch (error) {
        console.error("mentorProfile Error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Book a mentorship session with a specific mentor by mentor's User ID
const mentorBooking = async (req, res) => {
    try {
        const { topic, dateTime } = req.body;
        const mentor = await MentorInfo.findOne({ userId: req.params.id });
        if (!mentor) {
            return res.status(404).json({
                success: false,
                message: "Mentor profile not found"
            });
        }
        const mentorship = await Mentorship.create({
            mentor: mentor.userId,
            mentee: req.user._id,
            topic: topic,
            dateTime: dateTime,
            status: 'pending'
        });
        return res.status(200).json({
            success: true,
            data: mentorship
        });
    } catch (error) {
        console.error("mentorBooking Error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Accept, reject, or complete a mentorship booking
const mentorShipDone = async (req, res) => {
    try {
        const { status } = req.body;
        const mentorship = await Mentorship.findById(req.params.id);
        if (!mentorship) {
            return res.status(404).json({
                success: false,
                message: "No mentorship session found"
            });
        }
        mentorship.status = status;
        await mentorship.save();
        return res.status(200).json({
            success: true,
            data: mentorship
        });
    } catch (error) {
        console.error("mentorShipDone Error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Rate a mentor
const mentorRating = async (req, res) => {
    try {
        const { rating } = req.body;
        const mentor = await MentorInfo.findOne({ userId: req.params.id });
        if (!mentor) {
            return res.status(404).json({
                success: false,
                message: "Mentor profile not found"
            });
        }

        mentor.ratings.push(rating);
        if (!mentor.mentorStudents.includes(req.user._id)) {
            mentor.mentorStudents.push(req.user._id);
        }
        
        let totalRating = 0;
        for (const num of mentor.ratings) {
            totalRating += num;
        }
        const avg = totalRating / mentor.ratings.length;
        
        // Wait, ratings is an array of numbers in the schema. But wait, in the original code,
        // it tried to re-assign mentor.ratings = avg. In the schema, mentor.ratings is a number array!
        // So let's store the average rating in a new field or we can just leave ratings as array and calculate average on the fly,
        // or re-assign ratings? Let's check the schema:
        // ratings : [{ type: Number }]
        // mentorStudents : [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]
        // So mentor.ratings is indeed a number array. Overwriting mentor.ratings = avg would make it [avg], which is fine,
        // or we can calculate avg on display. Let's keep it as is or save the average by clearing ratings and pushing average,
        // or just calculate average on display in the frontend. We will calculate the average in the frontend,
        // and keep the rating array growing so multiple students can rate it!
        // That is much better! So we just save the rating to the ratings array.
        await mentor.save();

        return res.status(200).json({
            success: true,
            data: mentor
        });
    } catch (error) {
        console.error("mentorRating Error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Fetch mentorship bookings where the logged-in user is the mentee
const menteeSessions = async (req, res) => {
    try {
        if (!req.user || !req.user._id) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }
        const mentorships = await Mentorship.find({ mentee: req.user._id })
            .populate("mentor", "name email department semester year profileimage")
            .sort({ createdAt: -1 });
        return res.status(200).json({
            success: true,
            data: mentorships
        });
    } catch (error) {
        console.error("menteeSessions Error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Rate a mentorship session booking and sync to mentor ratings
const rateSession = async (req, res) => {
    try {
        const { rating } = req.body;
        const mentorship = await Mentorship.findById(req.params.id);
        if (!mentorship) {
            return res.status(404).json({ success: false, message: "Mentorship session not found" });
        }
        
        // Save rating to the session
        mentorship.rating = rating;
        await mentorship.save();

        // Also save rating to the mentor's profile
        const mentorProfile = await MentorInfo.findOne({ userId: mentorship.mentor });
        if (mentorProfile) {
            mentorProfile.ratings.push(rating);
            if (!mentorProfile.mentorStudents.includes(req.user._id)) {
                mentorProfile.mentorStudents.push(req.user._id);
            }
            await mentorProfile.save();
        }

        return res.status(200).json({
            success: true,
            data: mentorship
        });
    } catch (error) {
        console.error("rateSession Error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export {
    getAllMentor,
    getMetorById,
    mentorDashboard,
    mentorProfile,
    mentorBooking,
    mentorRating,
    mentorShipDone,
    menteeSessions,
    rateSession
};
