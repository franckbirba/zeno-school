import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema({
  fieldId: { type: String, required: true },
  value: mongoose.Schema.Types.Mixed, // string, number, array, object
  fileUrl: String, // for file uploads
}, { _id: false });

const formResponseSchema = new mongoose.Schema({
  formId: { type: mongoose.Schema.Types.ObjectId, ref: 'Form', required: true },

  // Respondent
  userId: String,
  userType: {
    type: String,
    enum: ['candidate', 'student', 'parent', 'partner', 'alumni', 'staff', 'anonymous'],
    default: 'anonymous',
  },
  userEmail: String,
  userName: String,

  // Answers
  answers: [answerSchema],

  // Completion
  status: {
    type: String,
    enum: ['partial', 'complete'],
    default: 'complete',
  },
  currentPage: { type: Number, default: 0 }, // for partial saves

  // Quiz scoring (only for quiz mode)
  quizResult: {
    score: Number, // percentage 0-100
    correctCount: Number,
    totalQuestions: Number,
    passed: Boolean,
    timeSpent: Number, // seconds
    detailedResults: [{
      fieldId: String,
      isCorrect: Boolean,
      points: Number,
    }],
  },

  // Metadata
  completedAt: Date,
  timeSpent: Number, // seconds
  ipAddress: String,
  userAgent: String,
  source: String,
}, {
  timestamps: true,
});

// Indexes
formResponseSchema.index({ formId: 1 });
formResponseSchema.index({ userId: 1, userType: 1 });
formResponseSchema.index({ completedAt: -1 });
formResponseSchema.index({ formId: 1, userId: 1 }, { unique: false }); // allow multiple submissions

const FormResponse = mongoose.model('FormResponse', formResponseSchema);
export default FormResponse;
