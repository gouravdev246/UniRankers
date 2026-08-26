import mongoose from 'mongoose'

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    regID: {
        type: String,
        unique: true,
        index: true // Change indexedDB to index
    },
    email: {
        type: String,
        required: true,
        unique: true,
        index: true, // Change indexedDB to index
        trim: true
    },
    role: {
        type: String,
        enum: ['student', 'teacher', 'admin', 'mentor'],
        default: 'student',
    },
    password: {
        type: String,
        trim: true
    },
    department: {
        type: String,
    },
    semester: {
        type: String,
    },
    year: {
        type: Number,
        enum: [1, 2, 3, 4],
        default: 1
    },
    cgpa: {
        type: Number, // Changed from String to Number
        min: 0,
        max: 10,
        default: 0
    },
    hostel: {
        type: String,
    },
    profileimage: {
        type: String 
    },
    socialprofiles: [{
        type: String 
    }],
    skills: [{
        type: String 
    }],
    interests: [{
        type: String 
    }],

    // Achievement Counts (Verified by posts)
    hackathonCount: { type: Number, default: 0 },
    projectCount: { type: Number, default: 0 },
    internshipCount: { type: Number, default: 0 },
    certificateCount: { type: Number, default: 0 },

    // Coding Platform Stats
    codingProfiles: {
        leetcode: { 
            username: String, 
            solvedCount: { type: Number, default: 0 } 
        },
        hackerrank: { 
            username: String, 
            solvedCount: { type: Number, default: 0 } 
        },
        github: { 
            username: String, 
            totalCommits: { type: Number, default: 0 },
            totalRepos: { type: Number, default: 0 },
            repositories: [{
                name: { type: String },
                description: { type: String },
                html_url: { type: String },
                stars: { type: Number, default: 0 },
                forks: { type: Number, default: 0 },
                language: { type: String },
                updatedAt: { type: Date }
            }],
            connectedAt: { type: Date }
        }
    },

    // Computed Ranking
    rankingScore: { 
        type: Number, 
        default: 0, 
        index: true 
    },
    rankByYear: { 
        type: Number 
    },
    rankOverall: { 
        type: Number 
    },
    postCount: { 
        type: Number, 
        default: 0 
    } , 
    embedding: {
        vector: {
            type: [Number],
            default: []
        },
        model: {
            type: String,
            default: "Qwen/Qwen3-Embedding-8B"
        },
        generatedAt: {
            type: Date,
            default: null
        }
    },

    recommendationScore: {
      type: Number,
      default: 0,
    },


}, {
    timestamps: true, // Adds createdAt and updatedAt fields
})
// At the bottom of the User schema definition
UserSchema.index({ rankingScore: -1 }); // Faster sorting
UserSchema.index({ year: 1, rankingScore: -1 }); // Faster "Year-wise" ranking



const User = mongoose.model('User', UserSchema)
export default User;