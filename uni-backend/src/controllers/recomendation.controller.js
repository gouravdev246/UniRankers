import User from "../models/User.js";
import { generateEmbedding, userTostring } from "../services/embeddings.service.js";
import redis from "../config/redis.js"; // Import redis client
const CACHE_TTL = 3600; // Cache time-to-live in seconds (1 hour)
/**
 * Endpoint to generate and update the logged-in user's profile embedding.
 * POST /api/v1/users/recommendations/update
 */
const recommendationScore = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const userString = await userTostring(userId);
        if (!userString) {
            return res.status(400).json({ message: "Failed to generate user profile text" });
        }

        const userEmbedding = await generateEmbedding(userString);
        
        user.embedding = {
            vector: userEmbedding,
            model: "Qwen/Qwen3-Embedding-8B",
            generatedAt: new Date()
        };

        await user.save();

        // Invalidate Redis Cache when the user's vector details change
        const cacheKey = `user:recommendations:${userId}`;
        await redis.del(cacheKey);

        return res.status(200).json({
            message: "Embedding updated and cache invalidated successfully",
            dimensions: userEmbedding.length
        });
    } catch (error) {
        console.error("[recommendationScore Error]:", error);
        return res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

/**
 * Get top 10 recommended users for the logged-in user using Atlas Vector Search.
 * GET /api/v1/users/recommendations
 */
const getRecommendations = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        const cacheKey = `user:recommendations:${userId}`;
        // 1. Try fetching recommendations from Redis Cache
        if(redis.status === "ready"){
            try{

                const cachedData = await redis.get(cacheKey);
                if (cachedData) {
                    return res.status(200).json(JSON.parse(cachedData));
                }
            }catch(err){
                console.log("[getRecommendations Redis GET Error] : ", err.message)
            }
        }
        // 2. Cache Miss - Fetch user and run Vector Search
        let user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        let queryVector = user.embedding?.vector;
        if (!queryVector || queryVector.length === 0) {
            console.log(`Embedding not found for user ${userId}. Generating on-the-fly...`);
            const userString = await userTostring(userId);
            if (!userString) {
                return res.status(400).json({ message: "Failed to generate profile text for embedding" });
            }
            const userEmbedding = await generateEmbedding(userString);
            user.embedding = {
                vector: userEmbedding,
                model: "Qwen/Qwen3-Embedding-8B",
                generatedAt: new Date()
            };
            await user.save();
            queryVector = userEmbedding;
        }
        // Perform MongoDB Atlas Vector Search Aggregation Pipeline
        const recommendations = await User.aggregate([
            {
                $vectorSearch: {
                    index: "vector_index",
                    path: "embedding.vector",
                    queryVector: queryVector,
                    numCandidates: 100,
                    limit: 11
                }
            },
            {
                $match: {
                    _id: { $ne: user._id }
                }
            },
            {
                $limit: 10
            },
            {
                $project: {
                    _id: 1,
                    name: 1,
                    profileImage: { $ifNull: ["$profileimage", { $concat: ["https://api.dicebear.com/7.x/adventurer-neutral/svg?seed=", "$name"] }] },
                    department: 1,
                    year: 1,
                    similarityScore: { $meta: "vectorSearchScore" }
                }
            }
        ]);
        // 3. Store the result in Redis with a TTL of 1 hour
        if(redis.status === "ready"){
            try{
                await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(recommendations));
            }catch(err){
                console.log("[getRecommendations Redis SETEX Error] : ", err.message)
            }
        }
        return res.status(200).json(recommendations);
    } catch (error) {
        console.error("[getRecommendations Error]:", error);
        return res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

export {getRecommendations , recommendationScore}