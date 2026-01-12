import mongoose from 'mongoose';

const formResponseSchema = new mongoose.Schema({
  formId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Form',
    required: true,
  },
  surveyId: {
    type: String,
    required: true,
  },
  userId: {
    type: String,
    required: true,
  },
  userType: {
    type: String,
    enum: ['candidate', 'student', 'alumni', 'staff', 'user'],
    required: true,
  },
  userEmail: String,
  userName: String,

  // Response data from Formbricks
  responseId: String, // Formbricks response ID
  data: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },

  completedAt: {
    type: Date,
    default: Date.now,
  },
  timeSpent: Number, // Time in seconds

  // Metadata
  ipAddress: String,
  userAgent: String,
  source: String,
}, {
  timestamps: true,
});

// Indexes
formResponseSchema.index({ formId: 1 });
formResponseSchema.index({ userId: 1, userType: 1 });
formResponseSchema.index({ surveyId: 1 });
formResponseSchema.index({ completedAt: -1 });

const FormResponse = mongoose.model('FormResponse', formResponseSchema);

export default FormResponse;
