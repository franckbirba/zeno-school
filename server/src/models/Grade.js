import mongoose from 'mongoose';

const gradeSchema = new mongoose.Schema({
  studentId: {
    type: String,
    required: true,
    index: true,
  },
  promotionId: {
    type: String,
    required: true,
  },
  moduleId: {
    type: String,
    required: true,
    index: true,
  },
  moduleName: String,
  moduleCode: String,
  evaluationType: {
    type: String,
    enum: ['exam', 'project', 'quiz', 'homework', 'presentation', 'practical', 'other'],
    required: true,
  },
  evaluationName: String,
  score: {
    type: Number,
    required: true,
  },
  maxScore: {
    type: Number,
    default: 20,
  },
  percentage: Number,
  letterGrade: String,
  credits: {
    type: Number,
    default: 0,
  },
  semester: Number,
  year: Number,
  academicYear: String,
  date: {
    type: Date,
    default: Date.now,
  },
  feedback: String,
  evaluatedBy: String,
  isPassed: {
    type: Boolean,
    default: false,
  },
  weight: {
    type: Number,
    default: 1,
  },
}, {
  timestamps: true,
});

gradeSchema.index({ studentId: 1, moduleId: 1 });
gradeSchema.index({ promotionId: 1, moduleId: 1 });

const Grade = mongoose.model('Grade', gradeSchema);

export default Grade;
