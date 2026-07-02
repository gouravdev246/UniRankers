import mongoose from "mongoose";

const MentorSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    expertise: {
        type: [String],
        default: [],
    },
    yearsOfExperience: {
        type: Number,
        default: 0,
    },
    languagesSpoken: {
        type: [String],
        default : "English"
    },
    modeOfMentorship: {
        type: [String],
        enum: ["Online", "Offline"],
        default : "Online"
    },
    availability: [{
        type: String,
    
    }],
    reasonForMentoring: {
        type: String,
        
    },
    socialLinks: [{
        type: String,
       
    }],
    bio: {
        type: String,
        
    },
    price : {
        type: Number,
        default: 0
    },
    ratings : [{
        type: Number,
        
    }] ,
    mentorStudents : [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        
    }],
    
})

const MentorInfo = mongoose.model('MentorInfo', MentorSchema)
export default MentorInfo;