import User from '../models/User.js';
import { RANKING_WEIGHTS as W } from '../utils/constants.js';


const calculateScore = (user = {}) => {
    const cp = user.codingProfiles || {};
    
    // Fallback logic for scores in case user data is partial
    const score = 
        (user.cgpa || 0) * (W.CGPA_MULTIPLIER || 200) +
        (user.hackathonCount || 0) * (W.HACKATHON || 150) +
        (user.projectCount || 0) * (W.PROJECT || 100) +
        (user.internshipCount || 0) * (W.INTERNSHIP || 200) +
        (user.certificateCount || 0) * (W.CERTIFICATE || 100) +
        (cp.leetcode?.solvedCount || 0) * (W.LEETCODE_PROBLEM || 10) +
        (cp.hackerrank?.solvedCount || 0) * (W.HACKERRANK_PROBLEM || 10) +
        (cp.github?.totalCommits || 0) * (W.GITHUB_COMMIT || 5) +
        (user.postCount || 0) * (W.PLATFORM_POST || 10);

    return Math.round(score);
};

/**
 * Helper to recalculate and persist any user's score to the database.
 * This is called automatically when a user creates/deletes a post, 
 * updates their profile, or connects a coding platform.
 */
const updateAndSaveScore = async (userId) => {
    try {
        const user = await User.findById(userId);
        if (!user) {
            console.warn(`User with ID ${userId} not found for score update.`);
            return null;
        }

        const newScore = calculateScore(user);
        
        // Only update if the score has actually changed
        if (user.rankingScore !== newScore) {
            user.rankingScore = newScore;
            await user.save();
        }
        
        return newScore;
    } catch (error) {
        console.error("Score Update Error in ranking.service.js:", error);
        return null;
    }
};



const recalculateUserRanking = async () => {
    try {
        console.log("Starting platform-wide ranking recalculation...");
        
        // Fetch all users
        const users = await User.find({});
        
        const updatePromises = users.map(async (user) => {
            const newScore = calculateScore(user);
            if (user.rankingScore !== newScore) {
                user.rankingScore = newScore;
                return user.save();
            }
            return null;
        });

        await Promise.all(updatePromises);
        
        console.log(`Successfully recalculated rankings for ${users.length} users.`);
        return { success: true, processedCount: users.length };
    } catch (error) {
        console.error("Critical error during bulk ranking recalculation:", error);
        throw error;
    }
};

export { calculateScore, updateAndSaveScore, recalculateUserRanking };