import express from 'express';
import { getUserById } from '../controllers/user.controller.js';
import { getRecommendations, recommendationScore } from '../controllers/recomendation.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Vector search recommendations (must be registered BEFORE parameterized /:id)
router.get('/recommendations', authenticate, getRecommendations);
router.post('/recommendations/update', authenticate, recommendationScore);

router.get('/:id', getUserById);

export default router;

