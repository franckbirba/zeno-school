import mongoose from 'mongoose';

const jobOfferSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  company: {
    type: String,
    required: true,
  },
  location: {
    type: String,
    default: 'Abidjan',
  },
  type: {
    type: String,
    enum: ['internship', 'alternance', 'cdi', 'cdd', 'freelance'],
    default: 'internship',
  },
  sector: {
    type: String,
    default: 'Tech / IT',
  },
  description: {
    type: String,
    required: true,
  },
  requirements: [{
    type: String,
  }],
  salary: String,
  duration: String,
  deadline: Date,
  contact: {
    type: String,
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  postedAt: {
    type: Date,
    default: Date.now,
  },
  applications: {
    type: Number,
    default: 0,
  },
  // Tracking who posted the offer
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  // Link to alumni who posted (if applicable)
  alumniId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Alumni',
  },
  // Link to partner who posted (if applicable)
  partnerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Partner',
  },
  // Review workflow for partner-submitted offers
  status: {
    type: String,
    enum: ['draft', 'pending_review', 'published', 'rejected', 'archived'],
    default: 'published',
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  reviewedAt: Date,
  reviewNotes: String,
}, {
  timestamps: true,
});

// Index for faster searches
jobOfferSchema.index({ title: 'text', company: 'text', description: 'text' });
jobOfferSchema.index({ type: 1 });
jobOfferSchema.index({ sector: 1 });
jobOfferSchema.index({ isActive: 1 });
jobOfferSchema.index({ deadline: 1 });
jobOfferSchema.index({ partnerId: 1 });
jobOfferSchema.index({ status: 1 });

const JobOffer = mongoose.model('JobOffer', jobOfferSchema);

export default JobOffer;
