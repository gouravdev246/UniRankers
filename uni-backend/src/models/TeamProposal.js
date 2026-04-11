import mongoose from 'mongoose';

const TeamProposalSchema = new mongoose.Schema({

  author:       { type: ObjectId, ref: 'User', required: true },
  title:        { type: String, required: true },          
  description:  { type: String, required: true },
  eventName:    { type: String },                            
  skillsNeeded: [{ type: String }],                          
  teamSize:     { type: Number, default: 4 },
  currentMembers: [{ type: ObjectId, ref: 'User' }],
  status:       { type: String, enum: ['open','closed'], default: 'open' },
  deadline:     { type: Date },
  timestamps: true

});

const TeamProposal = mongoose.model('TeamProposal', TeamProposalSchema);
export default TeamProposal;