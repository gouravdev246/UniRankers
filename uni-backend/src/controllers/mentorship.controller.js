import Mentor from "../models/MentorInfo.js";
import MentorInfo from "../models/MentorInfo.js";
import Mentorship from "../models/Mentorship.js";
import User from "../models/User.js";



const getAllMentor = async (req , res)=>{
    const mentors = await User.find({role: 'mentor'});
    if(!mentors){
        return res.status(404).json({
            success: false,
            message: "No mentors found"
        })
    }
    return res.status(200).json({
        success: true,
        data: mentors
    })
}

const getMetorById = async (req , res)=>{
    const mentors = await mentorInfo.findById(req.params.id);
    if(!mentor){
        return res.status(404).json({
            success: false,
            message: "No mentors found"
        })
    }
    return res.status(200).json({
        success: true,
        data: mentors
    })
}

const mentorDashboard = async (req , res)=>{

    const mentorships = await Mentorship.find({mentor: req.user._id}).populate("mentee");
    if(!mentorships){
        return res.status(404).json({
            success: false,
            message: "No mentorships found"
        })
    }
    return res.status(200).json({
        success: true,
        data: mentorships
    })

}

const mentorProfile = async (req ,  res)=>{
    const {expertise , yearsOfExperience , languagesSpoken , modeOfMentorship , availability , reasonForMentoring , socialLinks , bio , price} = req.body;
    const mentor = await Mentor.findOne({ userId : req.user._id});
    if(!mentor){
        return res.status(404).json({
            success: false,
            message: "No mentors found"
        })
    }
    mentor.expertise = expertise;
    mentor.yearsOfExperience = yearsOfExperience;
    mentor.languagesSpoken = languagesSpoken;
    mentor.modeOfMentorship = modeOfMentorship;
    mentor.availability = availability;
    mentor.reasonForMentoring = reasonForMentoring;
    mentor.socialLinks = socialLinks;
    mentor.bio = bio;
    mentor.price = price;
    const updateMentor = await mentor.save();
    return res.status(200).json({
        success: true,
        data: updateMentor
    })
}


const mentorBooking = async (req , res) =>{
    const { topic , dateTime } = req.body 
    const mentor = await mentorInfo.findById(req.params.id);
    if(!mentor){
        return res.status(404).json({
            success: false,
            message: "No mentors found"
        })
    }
    const mentorship = await Mentorship.create({
        mentor: mentor.id,
        mentee: req.user._id,
        topic: topic,
        dateTime: dateTime
    })
    return res.status(200).json({
        success: true,
        data: mentorship
    })
}

const mentorShipDone = async (req , res)=>{
    const { status } = req.body
    const mentorship = await Mentorship.findById(req.params.id);
    if(!mentorship){
        return res.status(404).json({
            success: false,
            message: "No mentorship found"
        })
    }
    mentorship.status = status;
    await mentorship.save();
    return res.status(200).json({
        success: true,
        data: mentorship
    })
}

const mentorRating = async (req , res)=>{
    const { rating } = req.body 
    
    const mentor = await MentorInfo.findById(req.params.id);
    console.log(mentor)
    if(!mentor){
        return res.status(404).json({
            success: false,
            message: "No mentors found"
        })
    }
    await mentor.ratings.push(rating)
    await mentor.mentorStudents.push(req.user._id)
    await mentor.save()
    let avgRating = await mentor.ratings 
    let totalRating = 0;
    for(const num of avgRating){
        totalRating += num;
    }
    let avg = totalRating / avgRating.length;
    mentor.ratings = avg;
    await mentor.save();
    return res.status(200).json({
        success: true,
        data: mentor
    })

}







export {getAllMentor , getMetorById , mentorDashboard , mentorProfile , mentorBooking , mentorRating , mentorShipDone}





