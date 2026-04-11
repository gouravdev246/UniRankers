import mongoose from 'mongoose';

const TeamApplicationSchema = new mongoose.Schema({
  proposalId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'TeamProposal', 
    required: true 
  },
  applicant: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  message: { 
    type: String, 
    required: true 
  }, 
  status: { 
    type: String, 
    enum: ['pending', 'accepted', 'rejected'], 
    default: 'pending' 
  }
}, { timestamps: true });

TeamApplicationSchema.index({ proposalId: 1, applicant: 1 }, { unique: true });

const TeamApplication = mongoose.model('TeamApplication', TeamApplicationSchema);
export default TeamApplication;
