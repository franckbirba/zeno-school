import mongoose from 'mongoose';

const testSessionSchema = new mongoose.Schema({
  candidate: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Candidate',
    required: true,
  },
  quiz: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
    required: true,
  },
  startedAt: {
    type: Date,
    default: Date.now,
  },
  expiresAt: {
    type: Date,
    required: true,
  },
  submittedAt: Date,
  answers: [{
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
    },
    selectedChoices: [String], // Array of choice IDs
    answeredAt: Date,
  }],
  status: {
    type: String,
    enum: ['in-progress', 'submitted', 'expired', 'abandoned'],
    default: 'in-progress',
  },
  // Anti-cheating measures
  suspiciousActivity: [{
    type: {
      type: String,
      enum: ['tab-change', 'fullscreen-exit', 'copy-paste', 'right-click'],
    },
    timestamp: Date,
  }],
  ipAddress: String,
  userAgent: String,
}, {
  timestamps: true,
});

// Index for quick lookups
testSessionSchema.index({ candidate: 1, quiz: 1 });
testSessionSchema.index({ status: 1 });

// Check if session is expired
testSessionSchema.methods.isExpired = function() {
  return new Date() > this.expiresAt;
};

// Check if session is active
testSessionSchema.methods.isActive = function() {
  return this.status === 'in-progress' && !this.isExpired();
};

// Get time remaining in seconds
testSessionSchema.methods.getTimeRemaining = function() {
  const now = new Date();
  const remaining = Math.max(0, this.expiresAt - now);
  return Math.floor(remaining / 1000);
};

// Get answered question count
testSessionSchema.methods.getAnsweredCount = function() {
  return this.answers.filter(a => a.selectedChoices && a.selectedChoices.length > 0).length;
};

// Auto-expire sessions (pre middleware)
testSessionSchema.pre('save', function(next) {
  if (this.isExpired() && this.status === 'in-progress') {
    this.status = 'expired';
  }
  next();
});

const TestSession = mongoose.model('TestSession', testSessionSchema);

export default TestSession;
