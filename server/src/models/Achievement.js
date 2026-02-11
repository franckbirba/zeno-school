import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
  },
  badgeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Badge',
    required: true,
  },
  type: {
    type: String,
    enum: ['HACKATHON', 'COMPETITION', 'CERTIFICATION', 'CHALLENGE', 'MILESTONE', 'ACADEMIC', 'SOCIAL'],
    default: 'MILESTONE',
  },
  title: {
    type: String,
    required: true,
  },
  description: String,
  result: String, // e.g., "1st place", "Finalist"
  date: {
    type: Date,
    default: Date.now,
  },
  xp: {
    type: Number,
    default: 0,
  },
  proof: {
    url: String,
    filename: String,
    type: String,
  },
  validatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  validatedAt: Date,
  status: {
    type: String,
    enum: ['pending', 'validated', 'rejected'],
    default: 'validated',
  },
}, {
  timestamps: true,
});

// Index for faster searches
achievementSchema.index({ studentId: 1 });
achievementSchema.index({ badgeId: 1 });
achievementSchema.index({ type: 1 });
achievementSchema.index({ date: -1 });

const Achievement = mongoose.model('Achievement', achievementSchema);

export default Achievement;
