import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';
import User from '../models/User.js';
import { 
    getGitHubOAuthAuthorizeUrl, 
    exchangeCodeForToken, 
    getAuthenticatedGitHubUserData, 
    getGitHubUserData 
} from "../services/github.service.js";
import { getLeetCodeStats } from "../services/leetcode.service.js";
import { updateAndSaveScore } from "../services/ranking.service.js";

/**
 * Generate GitHub OAuth Authorization URL for the logged-in user.
 */
const getGitHubOAuthUrl = async (req, res) => {
    try {
        const userId = req.user._id;
        const clientOrigin = req.headers.origin || req.headers.referer ? new URL(req.headers.referer || req.headers.origin).origin : (ENV.FRONTEND_URL || 'https://unirankers.vercel.app');

        const host = req.get('host');
        const protocol = req.headers['x-forwarded-proto'] || req.protocol || (host.includes('localhost') ? 'http' : 'https');
        const callbackUrl = ENV.GITHUB_CALLBACK_URL || `${protocol}://${host}/api/v1/social/github/callback`;

        // Sign state with JWT so we can securely identify the user, client origin, and callbackUrl
        const state = jwt.sign({ userId, clientOrigin, callbackUrl, timestamp: Date.now() }, ENV.JWT_SECRET, { expiresIn: '15m' });

        // If redirect_uri is omitted, GitHub automatically redirects to the callback URL configured in the GitHub OAuth App
        const authUrl = getGitHubOAuthAuthorizeUrl(state);

        return res.status(200).json({
            success: true,
            authUrl,
            callbackUrl
        });
    } catch (error) {
        console.error("Get GitHub OAuth URL Error:", error.message);
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to generate GitHub OAuth URL"
        });
    }
};

/**
 * Handle OAuth callback from GitHub after user authorizes.
 */
const handleGitHubCallback = async (req, res) => {
    let frontendUrl = ENV.FRONTEND_URL || 'https://unirankers.vercel.app';
    try {
        const { code, state, error, error_description } = req.query;

        // Try decoding state early to determine the correct redirect origin
        if (state) {
            try {
                const preDecoded = jwt.verify(state, ENV.JWT_SECRET);
                if (preDecoded.clientOrigin) {
                    frontendUrl = preDecoded.clientOrigin;
                }
            } catch {}
        }

        if (error) {
            console.error("GitHub OAuth Error from GitHub:", error, error_description);
            return res.redirect(`${frontendUrl}/profile?github_status=error&message=${encodeURIComponent(error_description || error)}`);
        }

        if (!code || !state) {
            return res.redirect(`${frontendUrl}/profile?github_status=error&message=${encodeURIComponent("Missing authorization code or state")}`);
        }

        // Verify state token
        let decoded;
        try {
            decoded = jwt.verify(state, ENV.JWT_SECRET);
            if (decoded.clientOrigin) {
                frontendUrl = decoded.clientOrigin;
            }
        } catch (jwtErr) {
            return res.redirect(`${frontendUrl}/profile?github_status=error&message=${encodeURIComponent("Invalid or expired session state. Please try again.")}`);
        }

        const userId = decoded.userId;
        const user = await User.findById(userId);
        if (!user) {
            return res.redirect(`${frontendUrl}/profile?github_status=error&message=${encodeURIComponent("User not found")}`);
        }

        const host = req.get('host');
        const protocol = req.headers['x-forwarded-proto'] || req.protocol || (host.includes('localhost') ? 'http' : 'https');
        // 1. Exchange code for access token
        const accessToken = await exchangeCodeForToken(code);

        // 2. Fetch authenticated user data and repositories
        const githubData = await getAuthenticatedGitHubUserData(accessToken);

        if (!user.codingProfiles) {
            user.codingProfiles = {};
        }

        // 3. Save verified GitHub data
        user.codingProfiles.github = {
            username: githubData.username,
            accessToken: accessToken,
            totalCommits: githubData.totalCommits || 0,
            totalRepos: githubData.totalRepos || 0,
            repositories: githubData.repositories || [],
            connectedAt: new Date()
        };

        if (!Array.isArray(user.socialprofiles)) {
            user.socialprofiles = [];
        }
        user.socialprofiles[1] = githubData.profileUrl || `https://github.com/${githubData.username}`;

        await user.save();

        // 4. Update ranking score
        await updateAndSaveScore(userId);

        console.log(`[GitHub OAuth] Successfully connected @${githubData.username} for user ${user.name}`);

        return res.redirect(`${frontendUrl}/profile?github_status=success&username=${encodeURIComponent(githubData.username)}&commits=${githubData.totalCommits || 0}&repos=${githubData.totalRepos || 0}`);
    } catch (error) {
        console.error("GitHub Callback Processing Error:", error);
        return res.redirect(`${frontendUrl}/profile?github_status=error&message=${encodeURIComponent(error.message || "Failed to complete GitHub authentication")}`);
    }
};

/**
 * Re-Sync GitHub data (commits, repositories, profile stats) for an already connected user.
 */
const syncGitHubData = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const githubUsername = user.codingProfiles?.github?.username;
        if (!githubUsername) {
            return res.status(400).json({ 
                message: "No GitHub account connected yet. Please connect using GitHub OAuth first." 
            });
        }

        const userAccessToken = user.codingProfiles?.github?.accessToken || null;
        console.log(`[GitHub Re-Sync] Syncing GitHub data for verified user: ${githubUsername} (Has Token: ${Boolean(userAccessToken)})`);

        let githubData;
        if (userAccessToken) {
            githubData = await getAuthenticatedGitHubUserData(userAccessToken);
        } else {
            githubData = await getGitHubUserData(githubUsername, null);
        }

        user.codingProfiles.github = {
            username: githubData.username,
            accessToken: userAccessToken || githubData.accessToken || null,
            totalCommits: githubData.totalCommits || 0,
            totalRepos: githubData.totalRepos || 0,
            repositories: githubData.repositories || [],
            connectedAt: user.codingProfiles.github?.connectedAt || new Date()
        };

        if (!Array.isArray(user.socialprofiles)) {
            user.socialprofiles = [];
        }
        user.socialprofiles[1] = githubData.profileUrl || `https://github.com/${githubData.username}`;
        
        await user.save();

        // Trigger ranking score update
        const updatedScore = await updateAndSaveScore(userId);

        res.status(200).json({
            success: true,
            message: "GitHub data synced successfully",
            data: {
                username: githubData.username,
                name: githubData.name,
                avatarUrl: githubData.avatarUrl,
                profileUrl: githubData.profileUrl,
                totalCommits: githubData.totalCommits,
                totalRepos: githubData.totalRepos,
                repositoriesCount: githubData.repositories.length,
                repositories: githubData.repositories,
                rankingScore: updatedScore ?? user.rankingScore
            }
        });
    } catch (error) {
        console.error("GitHub Sync Error:", error.message);
        res.status(500).json({ 
            success: false,
            message: error.message || "Failed to sync GitHub data" 
        });
    }
};

/**
 * Disconnect GitHub profile for the logged-in user.
 */
const disconnectGitHubData = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (user.codingProfiles?.github) {
            user.codingProfiles.github = {
                username: "",
                totalCommits: 0,
                totalRepos: 0,
                repositories: [],
                connectedAt: null
            };
        }

        if (Array.isArray(user.socialprofiles)) {
            user.socialprofiles[1] = "";
        }

        await user.save();
        const updatedScore = await updateAndSaveScore(userId);

        res.status(200).json({
            success: true,
            message: "GitHub account disconnected successfully",
            rankingScore: updatedScore ?? user.rankingScore
        });
    } catch (error) {
        console.error("GitHub Disconnect Error:", error.message);
        res.status(500).json({ 
            success: false,
            message: "Failed to disconnect GitHub account" 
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

        let leetcodeData = await getLeetCodeStats(leetcodeUsername);

        if(user.codingProfiles.leetcode.username != "" && user.codingProfiles.leetcode.username != undefined){
            console.log("HERE! 1")
            user.codingProfiles.leetcode.solvedCount = leetcodeData.solvedCount; 
        }else{
            console.log("HERE! 2")
            if(leetcodeData.profile?.aboutMe.includes(user.regID)){
                console.log("HERE! 3")
                user.codingProfiles.leetcode.username = leetcodeUsername;
                user.codingProfiles.leetcode.solvedCount = leetcodeData.solvedCount; 
            }
            else{
                console.log("HERE! 4")
                return res.status(400).json({ message: "Please add your regID in your LeetCode profile" });
            }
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

export { 
    getGitHubOAuthUrl, 
    handleGitHubCallback, 
    syncGitHubData, 
    disconnectGitHubData, 
    syncleetcodeData 
};
