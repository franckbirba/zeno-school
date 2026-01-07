import mongoose from 'mongoose';

const candidateSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
  },
  lastName: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  phone: {
    type: String,
    required: true,
  },
  birthDate: Date,
  nationality: String,
  address: String,
  city: String,
  country: String,
  stage: {
    type: String,
    enum: ['lead', 'prospect', 'applicant', 'test', 'interview', 'offer', 'inscrit', 'rejected', 'abandoned'],
    default: 'lead',
  },
  source: {
    type: String,
    enum: ['website', 'referral', 'event', 'social', 'partner', 'other'],
  },
  program: String,
  year: Number,
  score: {
    type: Number,
    min: 0,
    max: 100,
  },
  assignedTo: String,
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium',
  },
  notes: [
    {
      content: String,
      author: String,
      createdAt: { type: Date, default: Date.now },
    },
  ],
  testsSent: [
    {
      moduleId: String,
      moduleName: String,
      sentAt: { type: Date, default: Date.now },
      completedAt: Date,
      score: Number,
      status: {
        type: String,
        enum: ['pending', 'in_progress', 'completed', 'failed'],
        default: 'pending',
      },
    },
  ],
  interviews: [
    {
      date: Date,
      interviewer: String,
      type: String,
      status: String,
      notes: String,
      score: Number,
    },
  ],
  documents: [
    {
      name: String,
      url: String,
      type: String,
      uploadedAt: { type: Date, default: Date.now },
    },
  ],
  moodleUserId: String,
}, {
  timestamps: true,
});

candidateSchema.index({ email: 1 });
candidateSchema.index({ stage: 1 });
candidateSchema.index({ program: 1, year: 1 });

const Candidate = mongoose.model('Candidate', candidateSchema);

export default Candidate;
