import mongoose from 'mongoose';

const SupporterBadgeSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    icon: {
        type: String // URL to badge icon
    },
    awardedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

const SupporterBadge = mongoose.model('SupporterBadge', SupporterBadgeSchema);
export default SupporterBadge;