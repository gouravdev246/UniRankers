import express from 'express';
import { toggleLike, getLikesByPost } from '../controllers/like.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Public route to view likes
router.get('/:postId', getLikesByPost);

// Protected route to toggle like
// Path: /api/v1/likes/:postId/toggle
router.post('/:postId/toggle', authenticate, toggleLike);

export default router;