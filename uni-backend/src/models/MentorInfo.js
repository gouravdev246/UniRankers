import mongoose from "mongoose";

const MentorSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    expertise: {
        type: [String],
        required: true
    },
    yearsOfExperience: {
        type: Number,
        required: true
    },
    languagesSpoken: {
        type: [String],
        required: true
    },
    modeOfMentorship: {
        type: [String],
        enum: ["Online", "Offline"],
        required: true
    },
    availability: [{
        type: String,
    
    }],
    reasonForMentoring: {
        type: String,
        
    },
    socialLinks: [{
        type: String,
        required: true
    }],
    bio: {
        type: String,
        required: true
    },
    price : {
        type: Number,
        default: 0
    },
    ratings : [{
        type: Number,
        
    }],
    
})

const Mentor = mongoose.model('MentorInfo', MentorSchema)
export default Mentor;