import express from 'express';
import { syncGitHubData , syncleetcodeData } from '../controllers/socialdata.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = express.Router();

// @route   POST /api/v1/social/github/sync
// @desc    Sync GitHub contributions for the logged-in user
// @access  Private
router.post('/github/sync', authenticate, syncGitHubData);
router.post('/leetcode/sync', authenticate, syncleetcodeData);

export default router;