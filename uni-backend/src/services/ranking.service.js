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
        (cp.github?.totalRepos || 0) * (W.GITHUB_REPO || 20) +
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



/**
 * Bulk recalculate scores AND ranks for all users in the system.
 * This function calculates:
 * 1. Ranking Score (based on weights)
 * 2. Overall Rank (1, 2, 3...)
 * 3. Year-wise Rank (Top student in 1st year, 2nd year, etc.)
 */
const recalculateUserRanking = async () => {
    try {
        console.log("Starting full ranking recalculation...");
        
        // 1. Fetch all users
        const users = await User.find({});

        // 2. First pass: Update everyone's rankingScore
        for (let user of users) {
          user.rankingScore = calculateScore(user);
        }

        // 3. Overall Ranking (Sort by score DESC)
        users.sort((a, b) => b.rankingScore - a.rankingScore);
        users.forEach((user, index) => {
            user.rankOverall = index + 1; // Rank 1 is the highest score
        });

        // 4. Year-wise Ranking
        const years = [1, 2, 3, 4];
        for (let year of years) {
            const yearUsers = users.filter(u => u.year === year);
            // Already sorted descending by overall ranking, so we just assign local ranks
            yearUsers.forEach((user, index) => {
                user.rankByYear = index + 1;
            });
        }

        // 5. Save all changes (using individual saves to trigger any hooks if needed)
        const savePromises = users.map(user => user.save());
        await Promise.all(savePromises);
        
        console.log(`Successfully updated rankings for ${users.length} users.`);
        return { success: true, processedCount: users.length };
    } catch (error) {
        console.error("Critical error during bulk ranking recalculation:", error);
        throw error;
    }
};

export { calculateScore, updateAndSaveScore, recalculateUserRanking };