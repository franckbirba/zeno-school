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
  instance: String, // e.g., "COT-1-1"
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
  letterGrade: {
    type: String,
    enum: ['A', 'B', 'C', 'D', 'Echec', 'N/A'],
  },
  finalGrade: String, // The numerical final grade as string (e.g., "15.5")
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
  // Epitech-specific fields
  skills: {
    type: Map,
    of: mongoose.Schema.Types.Mixed, // Each skill can have { validated: Boolean, value: String/Number }
  },
  skillsValidated: Number, // Total number of skills validated
  delivery: {
    uploaded: Boolean,
    bttf: Boolean,
    provisional: Boolean,
  },
  medals: Number,
  remarkable: Number,
  difficulty: String,
  ghost: Boolean,
  // Epitech Tesseract grading fields
  activityId: {
    type: String,
    index: true,
  },
  activityName: String,
  criteriaScores: {
    type: Map,
    of: mongoose.Schema.Types.Mixed, // Each criterion: { validated: Boolean, value: Number }
  },
  skillsScores: {
    type: Map,
    of: mongoose.Schema.Types.Mixed, // Each skill: { validated: Boolean, value: String/Number }
  },
  gradingSchema: {
    templateName: String,
    sourceModule: String,
  },
  comments: String,
  gradedAt: Date,
  status: {
    type: String,
    enum: ['pending', 'validated', 'rejected'],
    default: 'pending',
  },

  // Competency-based grading fields
  competencyScores: [{
    competencyId: String,
    competencyName: String,
    score: { type: Number, min: 0, max: 20 },
    validated: { type: Boolean, default: false },
    threshold: { type: Number, default: 10 },
  }],
  computedFinalGrade: Number,
  gradingMode: {
    type: String,
    enum: ['legacy', 'competency', 'epitech_tesseract'],
    default: 'legacy',
  },
}, {
  timestamps: true,
});

gradeSchema.index({ studentId: 1, moduleId: 1 });
gradeSchema.index({ promotionId: 1, moduleId: 1 });

const Grade = mongoose.model('Grade', gradeSchema);

export default Grade;
