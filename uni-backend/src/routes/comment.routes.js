import express from 'express';
import { deleteComment, getCommentsByPost, addComment } from '../controllers/comment.controller.js'
import { authenticate } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Get comments for a post
router.get('/:postid', getCommentsByPost);

// Add a comment to a post
router.post('/:postid', authenticate, addComment);

// Delete a comment
router.delete('/delete/:commentId', authenticate, deleteComment);

export default router;