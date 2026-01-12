import mongoose from 'mongoose';

const formSchema = new mongoose.Schema({
  surveyId: {
    type: String,
    required: true,
  },
  moodleQuizId: String, // Optional: ID du quiz Moodle associé
  title: {
    type: String,
    required: true,
  },
  description: String,
  context: {
    type: String,
    enum: ['admission', 'registration', 'satisfaction', 'campus_life', 'internship', 'alumni', 'event', 'other'],
    required: true,
  },
  targetRole: {
    type: String,
    enum: ['candidate', 'student', 'alumni', 'staff', 'all'],
    required: true,
  },
  active: {
    type: Boolean,
    default: true,
  },
  order: {
    type: Number,
    default: 0,
  },
  required: {
    type: Boolean,
    default: false,
  },
  deadline: Date,

  // Metadata
  createdBy: String,
  lastModifiedBy: String,

  // Statistics
  stats: {
    totalResponses: { type: Number, default: 0 },
    completionRate: { type: Number, default: 0 },
    averageTime: { type: Number, default: 0 }, // in seconds
  },
}, {
  timestamps: true,
});

// Indexes
formSchema.index({ context: 1 });
formSchema.index({ targetRole: 1 });
formSchema.index({ active: 1 });
formSchema.index({ order: 1 });

const Form = mongoose.model('Form', formSchema);

export default Form;
