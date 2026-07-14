import express from 'express';
import { getAllCommunityPost, createCommunityPost, deleteCommunityPost } from "../controllers/community.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get('/getallcommunitypost', getAllCommunityPost);
router.post('/createcommunitypost', authenticate, createCommunityPost);
router.delete('/deletecommunitypost/:id', authenticate, deleteCommunityPost);

export default router;