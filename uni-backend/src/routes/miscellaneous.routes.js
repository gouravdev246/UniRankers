import express from 'express';
import { reportUser , getAllReports , giveFeedBack } from "../controllers/miscellaneous.controller.js";
import { roleValidate } from "../middlewares/role.middleware.js";
import { authenticate } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post("/report", authenticate , reportUser);
router.get("/reports", roleValidate , getAllReports);
router.post("/feedback", authenticate , giveFeedBack);

export default router;
