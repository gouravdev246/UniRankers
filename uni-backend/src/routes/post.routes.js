import express from 'express';
import { createPost, getAllPost, getUserPosts , deletePost  ,editPost , getPostById} from '../controllers/post.controller.js';
import { upload } from '../middlewares/upload.middleware.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import {deletePostAuthMiddleware} from  "../middlewares/role.middleware.js"

const router = express.Router();

// Public Routes
router.get('/all', getAllPost);
router.get('/user/:id', getUserPosts);

// Protected Routes
// Middleware sequence: 
// 1. authenticate (Verify user is logged in)
// 2. upload.array('image', 5) (Process local file storage via multer)
// 3. createPost (Controller handles Cloudinary upload and DB entry)
router.post('/create',authenticate ,  upload.array('image', 5), createPost);
router.delete('/posts/:id', deletePostAuthMiddleware, deletePost);
router.put('/updatepost/:id' , deletePostAuthMiddleware , editPost ) ;
router.get("/:postId", getPostById);


export default router;