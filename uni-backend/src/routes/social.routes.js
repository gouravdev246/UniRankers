import express from 'express';
import { 
    getGitHubOAuthUrl, 
    handleGitHubCallback, 
    syncGitHubData, 
    disconnectGitHubData, 
    syncleetcodeData 
} from '../controllers/socialdata.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = express.Router();

// GitHub OAuth2 Connect Flow
router.get('/github/oauth-url', authenticate, getGitHubOAuthUrl);
router.get('/github/callback', handleGitHubCallback);

// GitHub Re-sync & Disconnect
router.post('/github/sync', authenticate, syncGitHubData);
router.post('/github/disconnect', authenticate, disconnectGitHubData);

// LeetCode Sync
router.post('/leetcode/sync', authenticate, syncleetcodeData);

export default router;