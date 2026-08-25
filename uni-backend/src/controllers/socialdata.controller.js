import User from '../models/User.js';
import { getTotalCommitContributions } from "../services/github.service.js";
import { getLeetCodeStats } from "../services/leetcode.service.js";
import { updateAndSaveScore } from "../services/ranking.service.js";

/**
 * Sync GitHub contributions for the logged-in user.
 * Expects github username to be already set or provided.
 */
const syncGitHubData = async (req, res) => {
    try {
        const userId = req.user._id;
        const { username } = req.body;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Update username if provided in request
        const githubUsername = username || user.codingProfiles?.github?.username;

        if (!githubUsername) {
            return res.status(400).json({ message: "GitHub username not set. Please provide it or update your profile." });
        }

        console.log(`Syncing GitHub data for user: ${githubUsername}`);

        const githubData = await getTotalCommitContributions(githubUsername);

        // Update User model
        user.codingProfiles.github.username = githubUsername;
        user.codingProfiles.github.totalCommits = githubData.totalCommitContributions;
        
        await user.save();

        // Trigger ranking score update
        await updateAndSaveScore(userId);

        res.status(200).json({
            message: "GitHub data synced successfully",
            data: {
                username: githubUsername,
                totalCommits: githubData.totalCommitContributions,
                breakdown: githubData.breakdown
            }
        });
    } catch (error) {
        console.error("GitHub Sync Error:", error.message);
        res.status(500).json({ 
            message: "Failed to sync GitHub data", 
            error: error.message 
        });
    }
};

/**
 * Sync LeetCode solved counts for the logged-in user.
 */
const syncleetcodeData = async (req, res) => {
    try {
        const userId = req.user._id;
        const { username } = req.body;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const leetcodeUsername = username || user.codingProfiles?.leetcode?.username;

        if (!leetcodeUsername) {
            return res.status(400).json({ message: "LeetCode username not set." });
        }

        console.log(`Syncing LeetCode data for: ${leetcodeUsername}`);

        const leetcodeData = await getLeetCodeStats(leetcodeUsername);

        // Update User model
        if(leetcodeData.profile?.aboutMe.includes(user.regID)){
            user.codingProfiles.leetcode.username = leetcodeUsername;
            user.codingProfiles.leetcode.solvedCount = leetcodeData.solvedCount; 
        }else{
            return res.status(400).json({ message: "Please add your regID in your LeetCode profile" });
        }
        
        
        await user.save();

        // Trigger ranking score update
        await updateAndSaveScore(userId);

        res.status(200).json({
            message: "LeetCode data synced successfully",
            data: {
                username: leetcodeUsername,
                solvedCount: leetcodeData.solvedCount,
                details: leetcodeData.details
            }
        });
    } catch (error) {
        console.error("LeetCode Sync Error:", error.message);
        res.status(500).json({ 
            message: "Failed to sync LeetCode data", 
            error: error.message 
        });
    }
};


export {syncGitHubData , syncleetcodeData }
