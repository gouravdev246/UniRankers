import mongoose from 'mongoose';

const RankingSnapshotSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    score: {
        type: Number,
        required: true
    },
    rank: {
        type: Number,
        required: true
    },
    snapshotDate: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

const RankingSnapshot = mongoose.model('RankingSnapshot', RankingSnapshotSchema);
export default RankingSnapshot;