import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['single-choice', 'multiple-choice', 'true-false'],
    default: 'single-choice',
  },
  category: {
    type: String, // 'grammar', 'vocabulary', 'algorithms', 'networking', etc.
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium',
  },
  choices: [{
    text: {
      type: String,
      required: true,
    },
    isCorrect: {
      type: Boolean,
      default: false,
    },
  }],
  explanation: String, // Explanation shown after submission
  points: {
    type: Number,
    default: 1,
  },
  tags: [String], // For filtering and organization
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

// Validate that at least one choice is correct
questionSchema.pre('save', function(next) {
  const hasCorrectAnswer = this.choices.some(choice => choice.isCorrect);
  if (!hasCorrectAnswer) {
    next(new Error('Question must have at least one correct answer'));
  }

  // For single-choice, only one answer should be correct
  if (this.type === 'single-choice' || this.type === 'true-false') {
    const correctCount = this.choices.filter(choice => choice.isCorrect).length;
    if (correctCount !== 1) {
      next(new Error('Single-choice question must have exactly one correct answer'));
    }
  }

  next();
});

// Method to check if answer is correct
questionSchema.methods.checkAnswer = function(selectedChoices) {
  if (this.type === 'single-choice' || this.type === 'true-false') {
    const correctChoice = this.choices.find(c => c.isCorrect);
    return selectedChoices[0] === correctChoice._id.toString();
  } else if (this.type === 'multiple-choice') {
    const correctChoiceIds = this.choices
      .filter(c => c.isCorrect)
      .map(c => c._id.toString())
      .sort();
    const selectedChoiceIds = selectedChoices.sort();
    return JSON.stringify(correctChoiceIds) === JSON.stringify(selectedChoiceIds);
  }
  return false;
};

const Question = mongoose.model('Question', questionSchema);

export default Question;
