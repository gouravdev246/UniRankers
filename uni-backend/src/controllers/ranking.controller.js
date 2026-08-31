/* src/controllers/ranking.controller.js */
import { JWT } from "google-auth-library";
import User from "../models/User.js";
import { mongo } from "mongoose";
import mongoose from "mongoose";
import redis from "../config/redis.js";

const getLeaderboard = async (req, res) => {
    try {
        const { year } = req.query;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        // Build a dynamic filter object (excluding admin accounts)
        const filter = {
            email: { $ne: "admin246@gmail.com" },
            role: { $ne: "admin" }
        };
        if (year) filter.year = parseInt(year);

        // Generate a dynamic key based on query parameters
        const cacheKey = `leaderboard:year:${year || 'all'}:page:${page}:limit:${limit}`;

        // 1. Check if Redis is connected and attempt to fetch cached leaderboard
        if (redis.status === "ready") {
            try {
                const cachedData = await redis.get(cacheKey);
                if (cachedData) {
                    return res.status(200).json(JSON.parse(cachedData));
                }
            } catch (redisErr) {
                console.warn("[Leaderboard Cache GET Error]:", redisErr.message);
            }
        }

        // 2. Query MongoDB if Redis is not connected or cache missed
        const users = await User.find(filter, "name profileimage university year rankingScore rankByYear rankOverall postCount codingProfiles")
            .sort({ rankingScore: -1 }) // Sort by highest score first
            .skip(skip)
            .limit(limit);

        const totalUsers = await User.countDocuments(filter);

        // Map data to include a generic "rank" field for the frontend
        const rankedData = users.map(user => {
            const userObj = user.toObject();
            // If filtering by year, show their year-rank as their position
            // Otherwise show overall platform rank
            userObj.rank = year ? user.rankByYear : user.rankOverall;
            return userObj;
        });

        const responseData = {
            success: true,
            filterApplied: { year },
            count: users.length,
            totalPages: Math.ceil(totalUsers / limit),
            currentPage: page,
            data: rankedData
        };

        // 3. Cache the data in Redis (5-minute TTL) only if Redis is connected
        if (redis.status === "ready") {
            try {
                await redis.setex(cacheKey, 600, JSON.stringify(responseData));
            } catch (redisErr) {
                console.warn("[Leaderboard Cache SETEX Error]:", redisErr.message);
            }
        }

        res.status(200).json(responseData);
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
const getUserRank = async (req, res) => {
    const { userId } = req.params;
    if (!userId) {
        return res.status(401).json({ message: "No id provided, access denied" });
    }

    const user = await User.findById(userId).select('rankingScore rankByYear rankOverall')
    if(!user){
        return res.status(401).json({message: "User not found"})

    }
    return res.status(200).json({message : "User Found!!" , user : user})

}
export { getLeaderboard ,getUserRank  };
