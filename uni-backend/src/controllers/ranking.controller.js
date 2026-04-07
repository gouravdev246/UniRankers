/* src/controllers/ranking.controller.js */
import { JWT } from "google-auth-library";
import User from "../models/User.js";
import { mongo } from "mongoose";
import mongoose from "mongoose";

const getLeaderboard = async (req, res) => {
    try {
        const { year } = req.query;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        // Build a dynamic filter object
        const filter = {};
        if (year) filter.year = parseInt(year);


        // Query: Filter first, then Sort by rankingScore
        const users = await User.find(filter, "name profileimage university year rankingScore postCount")
            .sort({ rankingScore: -1 }) // Sort by highest score first
            .skip(skip)
            .limit(limit);

        const totalUsers = await User.countDocuments(filter);

        res.status(200).json({
            success: true,
            filterApplied: { year },
            count: users.length,
            totalPages: Math.ceil(totalUsers / limit),
            currentPage: page,
            data: users
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
const getUserRank = async (req, res) => {
    const token = req.cookies.token;
    if (!token) {
        return res.status(401).json({ message: "No token provided, access denied" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select()

}
export { getLeaderboard };
