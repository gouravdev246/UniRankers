import express from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import * as chatController from '../controllers/chat.controller.js';

const router = express.Router();

// GET /api/v1/chat/token
router.get('/token', authenticate, chatController.getStreamToken);

// POST /api/v1/chat/ensure-user/:userId — ensures the target user exists in Stream before DM creation
router.post('/ensure-user/:userId', authenticate, chatController.ensureStreamUser);

export default router;
