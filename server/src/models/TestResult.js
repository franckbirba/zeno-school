import mongoose from 'mongoose';

const testResultSchema = new mongoose.Schema({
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
  session: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TestSession',
    required: true,
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  correctAnswers: {
    type: Number,
    required: true,
  },
  totalQuestions: {
    type: Number,
    required: true,
  },
  passed: {
    type: Boolean,
    required: true,
  },
  completedAt: {
    type: Date,
    default: Date.now,
  },
  timeSpent: {
    type: Number, // Time spent in seconds
    required: true,
  },
  attemptNumber: {
    type: Number,
    default: 1,
  },
  // Detailed breakdown
  answers: [{
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
    },
    selectedChoices: [String],
    isCorrect: Boolean,
    points: Number,
  }],
  // Category-wise performance
  categoryBreakdown: [{
    category: String,
    correct: Number,
    total: Number,
    percentage: Number,
  }],
  // Suspicious activity summary
  suspiciousActivityCount: {
    type: Number,
    default: 0,
  },
  flagged: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

// Index for quick lookups
testResultSchema.index({ candidate: 1, quiz: 1 });
testResultSchema.index({ passed: 1 });
testResultSchema.index({ completedAt: -1 });

// Get grade letter (A, B, C, D, F)
testResultSchema.methods.getGradeLetter = function() {
  if (this.score >= 90) return 'A';
  if (this.score >= 80) return 'B';
  if (this.score >= 70) return 'C';
  if (this.score >= 60) return 'D';
  return 'F';
};

// Get performance level
testResultSchema.methods.getPerformanceLevel = function() {
  if (this.score >= 90) return 'excellent';
  if (this.score >= 75) return 'good';
  if (this.score >= 60) return 'average';
  if (this.score >= 50) return 'below-average';
  return 'poor';
};

// Static method to get statistics for a quiz
testResultSchema.statics.getQuizStatistics = async function(quizId) {
  const results = await this.find({ quiz: quizId });

  if (results.length === 0) {
    return {
      totalAttempts: 0,
      averageScore: 0,
      passRate: 0,
      averageTime: 0,
    };
  }

  const totalAttempts = results.length;
  const averageScore = results.reduce((sum, r) => sum + r.score, 0) / totalAttempts;
  const passedCount = results.filter(r => r.passed).length;
  const passRate = (passedCount / totalAttempts) * 100;
  const averageTime = results.reduce((sum, r) => sum + r.timeSpent, 0) / totalAttempts;

  return {
    totalAttempts,
    averageScore: Math.round(averageScore * 10) / 10,
    passRate: Math.round(passRate * 10) / 10,
    averageTime: Math.round(averageTime),
  };
};

const TestResult = mongoose.model('TestResult', testResultSchema);

export default TestResult;
