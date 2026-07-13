import express from 'express';
import { 
    getAllMentor, 
    getMetorById, 
    mentorDashboard, 
    mentorProfile, 
    mentorBooking, 
    mentorRating, 
    mentorShipDone,
    menteeSessions,
    rateSession
} from '../controllers/mentorship.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/all-mentors', getAllMentor);
router.get('/mentor/:id', getMetorById);
router.get('/mentor-dashboard', authenticate, mentorDashboard);
router.get('/mentee-sessions', authenticate, menteeSessions);
router.put('/mentor-profile', authenticate, mentorProfile);
router.post('/mentor-booking/:id', authenticate, mentorBooking);
router.put('/mentor-rating/:id', authenticate, mentorRating);
router.put('/rate-session/:id', authenticate, rateSession);
router.put('/mentor-ship-done/:id', authenticate, mentorShipDone);

export default router;