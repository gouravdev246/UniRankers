import express from "express";
import { getLeaderboard, getUserRank } from "../controllers/ranking.controller.js";
import { recalculateUserRanking} from "../services/ranking.service.js"

const router = express.Router();

router.get("/leaderboard", getLeaderboard);
router.get("/user/:userId", getUserRank);
router.post('/recalculate' , recalculateUserRanking);




export default router;

