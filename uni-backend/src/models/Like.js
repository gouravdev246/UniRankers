import mongoose from 'mongoose';

const LikeSchema = new mongoose.Schema({
    postId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Post',
        required: true,
        index: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Compound index to prevent duplicate likes from same user on same post
LikeSchema.index({ postId: 1, user: 1 }, { unique: true });

const Like = mongoose.model('Like', LikeSchema);
export default Like;