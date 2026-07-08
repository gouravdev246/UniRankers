import User from "../models/User.js";
import { generateEmbedding , userTostring } from "../services/embeddings.service.js";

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

        return res.status(200).json({
            message: "Embedding updated successfully",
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

        let user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // If the user does not have an embedding, generate it on-the-fly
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
                    limit: 11 // Retrieve 11 candidate matches to account for self-exclusion
                }
            },
            {
                $match: {
                    _id: { $ne: user._id } // Exclude the current user
                }
            },
            {
                $limit: 10 // Return top 10 recommendations
            },
            {
                $project: {
                    _id: 1,
                    name: 1,
                    profileImage: "$profileimage",
                    department: 1,
                    year: 1,
                    similarityScore: { $meta: "vectorSearchScore" }
                }
            }
        ]);

        return res.status(200).json(recommendations);
    } catch (error) {
        console.error("[getRecommendations Error]:", error);
        return res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

export { recommendationScore, getRecommendations };