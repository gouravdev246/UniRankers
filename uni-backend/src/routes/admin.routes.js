import express from 'express';
import { getAllInfo , adminDeleteContent } from '../controllers/admin.controller.js';
import { deletePostAuthMiddleware, roleValidate } from '../middlewares/role.middleware.js';
const router = express.Router();

router.get('/all-info'  , roleValidate, getAllInfo)
router.delete('/admin-delete-content' , roleValidate ,  adminDeleteContent)

export default router;