import TeamProposal from "../models/TeamProposal.js";
import TeamApplication from "../models/TeamApplication.js";
import User from "../models/User.js";
import { createNotification } from "../services/notification.service.js";
import jwt from "jsonwebtoken";

/**
 * Create a new team finding proposal
 */
const createProposal = async (req, res) => {
    try {
        const { title, description, eventname, skillsneeded, teamsize, deadline } = req.body;
        
        // Use ID from auth middleware (assuming req.user exists from authMiddleware)
        const authorId = req.user?._id;

        if (!authorId) {
            return res.status(401).json({ success: false, message: "Authentication required" });
        }

        const proposal = await TeamProposal.create({
            author: authorId,
            title,
            description,
            eventName: eventname,
            skillsNeeded: skillsneeded,
            teamSize: teamsize,
            currentMembers: [authorId], // Author is the first member
            status: 'open',
            deadline
        });

        return res.status(201).json({
            success: true,
            message: "Proposal created successfully",
            proposal
        });

    } catch (err) {
        console.error('Error in createProposal:', err);
        return res.status(500).json({ success: false, message: err.message });
    }
}

/**
 * Get all team proposals with author details
 */
const getAllProposals = async (req, res) => {
    try {
        const allproposals = await TeamProposal.find()
            .populate('author', 'name profileimage')
            .populate('currentMembers', 'name profileimage')
            .sort({ createdAt: -1 });

        return res.status(200).json({ success: true, allproposals });
    } catch (err) {
        console.error("Error in getAllProposals:", err);
        return res.status(500).json({ success: false, message: err.message });
    }
}

/**
 * Apply to join a team
 */
const applyToTeam = async (req, res) => {
    try {
        const { proposalId, message } = req.body;
        const applicantId = req.user?._id;

        if (!proposalId || !message) {
            return res.status(400).json({ success: false, message: "Proposal ID and message are required" });
        }

        // 1. Check if proposal exists and is open
        const proposal = await TeamProposal.findById(proposalId);
        if (!proposal) {
            return res.status(404).json({ success: false, message: "Team proposal not found" });
        }

        if (proposal.status === 'closed') {
            return res.status(400).json({ success: false, message: "This team is already full or closed" });
        }

        // 2. Check if user is already a member
        if (proposal.currentMembers.includes(applicantId)) {
            return res.status(400).json({ success: false, message: "You are already a member of this team" });
        }

        // 3. Create application
        const application = await TeamApplication.create({
            proposalId,
            applicant: applicantId,
            message
        });

        // 4. Send Notification to proposal author
        await createNotification({
            recipient: proposal.author,
            sender: applicantId,
            type: 'team_request',
            relatedId: proposal._id,
            message: `someone applied to join your team for ${proposal.eventName || proposal.title}`
        });

        return res.status(201).json({
            success: true,
            message: "Application sent successfully",
            application
        });

    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ success: false, message: "You have already applied to this team" });
        }
        console.error("Error in applyToTeam:", err);
        return res.status(500).json({ success: false, message: err.message });
    }
}


const manageApplication = async (req, res) => {
    try {
        const { applicationId, status } = req.body; // status: 'accepted' or 'rejected'
        const authorId = req.user?._id;

        const application = await TeamApplication.findById(applicationId).populate('proposalId');
        if (!application) {
            return res.status(404).json({ success: false, message: "Application not found" });
        }

        // Check if the current user is the author of the proposal
        if (application.proposalId.author.toString() !== authorId.toString()) {
            return res.status(403).json({ success: false, message: "Not authorized to manage this application" });
        }

        application.status = status;
        await application.save();

        // If accepted, add applicant to team members
        if (status === 'accepted') {
            const proposal = await TeamProposal.findById(application.proposalId._id);
            
            if (!proposal.currentMembers.includes(application.applicant)) {
                proposal.currentMembers.push(application.applicant);
                
                // Auto-close proposal if team size is reached
                if (proposal.currentMembers.length >= proposal.teamSize) {
                    proposal.status = 'closed';
                }
                
                await proposal.save();
            }
        }

        // Send Notification to applicant
        const notifyType = status === 'accepted' ? 'team_accepted' : 'team_rejected';
        await createNotification({
            recipient: application.applicant,
            sender: authorId,
            type: notifyType,
            relatedId: application.proposalId._id,
            message: `Your application to join ${application.proposalId.eventName || application.proposalId.title} was ${status}`
        });

        return res.status(200).json({
            success: true,
            message: `Application ${status} successfully`,
            application
        });

    } catch (err) {
        console.error("Error in manageApplication:", err);
        return res.status(500).json({ success: false, message: err.message });
    }
}

/**
 * Get all applications for a specific team proposal (only author can view)
 */
const getApplicationsForProposal = async (req, res) => {
    try {
        const { proposalId } = req.params;
        const authorId = req.user?._id;

        const proposal = await TeamProposal.findById(proposalId);
        if (!proposal) {
            return res.status(404).json({ success: false, message: "Proposal not found" });
        }

        // Verify that the logged-in user is the author
        if (proposal.author.toString() !== authorId.toString()) {
            return res.status(403).json({ success: false, message: "Not authorized to view applications for this proposal" });
        }

        const applications = await TeamApplication.find({ proposalId })
            .populate('applicant', 'name profileimage university year rankingScore')
            .sort({ createdAt: -1 });

        return res.status(200).json({ success: true, applications });
    } catch (err) {
        console.error("Error in getApplicationsForProposal:", err);
        return res.status(500).json({ success: false, message: err.message });
    }
}

export { 
    createProposal, 
    getAllProposals, 
    applyToTeam, 
    manageApplication,
    getApplicationsForProposal
};