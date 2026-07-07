import express from 'express';
import { 
    createProposal, 
    getAllProposals, 
    applyToTeam, 
    manageApplication,
    getApplicationsForProposal
} from '../controllers/teamFinder.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Public routes
router.get('/proposals', getAllProposals);

// Protected routes (Require login)
router.use(authenticate);

router.post('/create-proposal', createProposal);
router.post('/apply', applyToTeam);
router.post('/manage-application', manageApplication);
router.get('/proposals/:proposalId/applications', getApplicationsForProposal);

export default router;