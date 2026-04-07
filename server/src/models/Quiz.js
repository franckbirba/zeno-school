import mongoose from 'mongoose';

const quizSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: String,
  type: {
    type: String,
    enum: ['admission', 'technical', 'language', 'other'],
    default: 'admission',
  },
  specialty: {
    type: String, // 'coding', 'cybersecurity', 'data', 'general', etc.
  },
  duration: {
    type: Number, // Duration in seconds
    required: true,
  },
  passingScore: {
    type: Number, // Percentage (0-100)
    required: true,
    min: 0,
    max: 100,
  },
  maxAttempts: {
    type: Number,
    default: 2,
  },
  questions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
  }],
  randomizeQuestions: {
    type: Boolean,
    default: true,
  },
  randomizeChoices: {
    type: Boolean,
    default: true,
  },
  showCorrectAnswers: {
    type: Boolean,
    default: true, // Show correction after submission
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft',
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

// Virtual for question count
quizSchema.virtual('questionCount').get(function() {
  return this.questions?.length || 0;
});

// Method to check if quiz is available
quizSchema.methods.isAvailable = function() {
  return this.status === 'published' && this.questions.length > 0;
};

const Quiz = mongoose.model('Quiz', quizSchema);

export default Quiz;
