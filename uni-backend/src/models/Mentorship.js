import mongoose from 'mongoose';

const MentorshipSchema = new mongoose.Schema({
    mentor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    mentee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    topic: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected', 'completed'],
        default: 'pending'
    },
    notes: {
        type: String
    },
    dateTime: {
        type: Date,
        required: true
    },
    rating: {
        type: Number,
        
    }
}, {
    timestamps: true
});

const Mentorship = mongoose.model('Mentorship', MentorshipSchema);
export default Mentorship;