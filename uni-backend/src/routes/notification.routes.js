import express from 'express';
import { 
    getNotifications, 
    markAsRead, 
    getUnreadCount 
} from '../controllers/notification.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(authenticate);

router.get('/', getNotifications);
router.get('/unread-count', getUnreadCount);
router.patch('/mark-as-read', markAsRead);

export default router;
