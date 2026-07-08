import express from 'express';
import * as authController from '../controllers/auth.controller.js';

const router = express.Router();

// Manual Auth Routes
router.post('/register', authController.registerUser);
router.post('/login', authController.loginUser);
router.post('/logout', authController.logoutUser);
router.post('/forget', authController.forgetUser);
router.post('/update', authController.updateUser);

// Google Auth Route
router.post('/google', authController.googleLogin);

// OTP send Route
router.post('/otp', authController.otpGenerator);

export default router;
