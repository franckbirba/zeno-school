import mongoose from 'mongoose';

// Module-level competency target (which competencies this module contributes to)
const competencyTargetSchema = new mongoose.Schema({
  competencyId: { type: String, required: true },  // refs Cursus.competencies._id
  weight: { type: Number, required: true, min: 0 },
}, { _id: false });

// Grading criterion schema
const gradingCriterionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: {
    type: String,
    enum: ['basic', 'intermediate', 'advanced', 'bonus', 'defense', 'code_quality', 'robustness', 'functional'],
  },
  requiresValidation: { type: Boolean, default: false },
  requiresValue: { type: Boolean, default: false },
  maxValue: { type: Number, default: 1 },
  weight: { type: Number, default: 1 },
}, { _id: false });

// Skill schema
const skillSchema = new mongoose.Schema({
  name: { type: String, required: true },
  domain: String,
}, { _id: false });

// Grading schema
const gradingSchemaSchema = new mongoose.Schema({
  templateName: String,
  sourceModule: String,
  sourceYear: String,
  criteria: [gradingCriterionSchema],
  skills: [skillSchema],
  gradingSystem: {
    type: {
      type: String,
      enum: ['epitech_tesseract', 'simple_percentage', 'weighted_criteria', 'pass_fail'],
    },
    letterGrades: [String],
    hasCriteriaValidation: Boolean,
    hasNumericScores: Boolean,
    hasSkillsTracking: Boolean,
    hasMoulinette: Boolean,
    moulinetteCriteria: [String],
  },
}, { _id: false });

// Activity-level competency weight (how much this activity contributes to a competency)
const activityCompetencyWeightSchema = new mongoose.Schema({
  competencyId: { type: String, required: true },  // refs Cursus.competencies._id
  weight: { type: Number, required: true, min: 0, default: 1 },
}, { _id: false });

// Activity/Phase schema (e.g., projects, defenses, TPs)
const activitySchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: String, // Allow any activity type for flexibility
  startDate: Date,
  endDate: Date,
  duration: Number, // in days
  hours: Number, // Duration in hours (alternative to days)
  recurrence: {
    type: String,
    enum: ['once', 'daily', 'weekly', 'biweekly', 'monthly'],
    default: 'once',
  },
  workMode: {
    type: String,
    enum: ['individual', 'pair', 'small_group', 'large_group'],
  },
  location: String,
  resources: [String],
  description: String,
  gradingSchema: gradingSchemaSchema,
  // Competency weights: which competencies this activity targets and with what weight
  competencyWeights: [activityCompetencyWeightSchema],
}, { _id: true });

const moduleSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  title: String, // Full title (e.g., "G1 - Unix System Programming")
  description: String,
  credits: {
    type: Number,
    default: 5,
  },
  semester: Number,
  year: Number,
  section: {
    type: String,
    // Allow any section value (bachelor-classique, dev-and-go, etc.)
  },
  type: {
    type: String,
    enum: ['core', 'elective', 'project', 'internship', 'foundation', 'specialization'],
    default: 'core',
  },
  category: {
    type: String,
    enum: ['programming', 'security', 'data', 'cloud', 'devops', 'ai', 'web', 'mobile', 'project', 'soft_skills'],
    default: 'programming',
  },
  hours: {
    lecture: { type: Number, default: 0 },
    practical: { type: Number, default: 0 },
    project: { type: Number, default: 0 },
  },
  prerequisites: [String],
  objectives: [String],
  syllabus: String,
  moodleQuizId: String,
  testType: {
    type: String,
    enum: ['diagnostic', 'technical', 'soft-skills', 'language', 'project'],
  },
  isAdmissionTest: {
    type: Boolean,
    default: false,
  },
  // Competency targets: which competencies this module contributes to, with weights
  competencyTargets: [competencyTargetSchema],

  // Epitech-specific fields
  cursusId: String, // Reference to the cursus this module belongs to
  defaultGradingTemplate: String,
  phases: [activitySchema], // Activities/phases within the module
  planning: {
    startDate: Date,
    endDate: Date,
    totalDuration: Number, // in days
    activities: [activitySchema],
  },
}, {
  timestamps: true,
});

// Note: code already has unique: true in schema (no need for duplicate index)
moduleSchema.index({ isAdmissionTest: 1 });
moduleSchema.index({ section: 1, year: 1 });

const Module = mongoose.model('Module', moduleSchema);

export default Module;
