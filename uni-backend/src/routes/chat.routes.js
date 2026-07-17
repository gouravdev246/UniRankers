import express from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import * as chatController from '../controllers/chat.controller.js';

const router = express.Router();

// GET /api/v1/chat/token
router.get('/token', authenticate, chatController.getStreamToken);

export default router;
