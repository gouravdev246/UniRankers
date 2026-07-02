import express from 'express';
import { getAllMentor , getMetorById , mentorDashboard , mentorProfile , mentorBooking , mentorRating , mentorShipDone} from '../controllers/mentorship.controller.js';
const router = express.Router();

router.get('/all-mentors' , getAllMentor)
router.get('/mentor/:id' , getMetorById)
router.get('/mentor-dashboard' , mentorDashboard)
router.put('/mentor-profile' , mentorProfile)
router.post('/mentor-booking/:id' , mentorBooking)
router.put('/mentor-rating/:id' , mentorRating)
router.put('/mentor-ship-done/:id' , mentorShipDone)

export default router;