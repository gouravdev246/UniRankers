import express from 'express';
import { getAllMentor , getMetorById , mentorDashboard , mentorProfile , mentorBooking , mentorRating , mentorShipDone} from '../controllers/mentorship.controller.js';
import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
const router = express.Router();

router.get('/all-mentors' , getAllMentor)
router.get('/mentor/:id' , getMetorById)
router.get('/mentor-dashboard' , mentorDashboard)
router.put('/mentor-profile' , authenticate , mentorProfile)
router.post('/mentor-booking/:id', authenticate , mentorBooking)
router.put('/mentor-rating/:id' , authenticate , mentorRating)
router.put('/mentor-ship-done/:id' , authenticate , mentorShipDone)

export default router;