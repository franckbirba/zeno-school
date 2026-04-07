import mongoose from 'mongoose';

const skillSourceSchema = new mongoose.Schema({
  type: String,
  gradingScaleId: Number,
  output: {
    type: { type: String },
    blocks: [String],
    min: Number,
  },
}, { _id: false });

const skillSchema = new mongoose.Schema({
  name: { type: String, required: true },
  tags: [String],
  flagOnly: { type: Boolean, default: false },
  sources: [skillSourceSchema],
  output: {
    binaryValidation: {
      outputValue: { type: Boolean, default: true },
      min: { type: Number, default: 1 },
    },
  },
}, { _id: false });

const tagRequirementSchema = new mongoose.Schema({
  tag: String,
  min: Number,
}, { _id: false });

const gradeRequirementSchema = new mongoose.Schema({
  numberOfSkills: {
    min: Number,
  },
  numberOfSkillsWithTags: [tagRequirementSchema],
  atLeastOneOf: [mongoose.Schema.Types.Mixed],
}, { _id: false });

const tesseractModuleSchema = new mongoose.Schema({
  moduleCode: { type: String, required: true },
  moduleName: String,
  status: { type: String, default: 'public' },
  academicYear: { type: Number, required: true },

  gradation: {
    A: gradeRequirementSchema,
    B: gradeRequirementSchema,
    C: gradeRequirementSchema,
    D: gradeRequirementSchema,
  },

  flags: {
    ghost: {
      skillsFailed: [String],
    },
  },

  skills: [skillSchema],

  lastValidated: Number,
  lastValidationDataHash: String,
  lastValidationCheck: Number,
  lastValidationAttemptState: String,
}, { timestamps: true });

tesseractModuleSchema.index({ moduleCode: 1, academicYear: 1 }, { unique: true });

const TesseractModule = mongoose.model('TesseractModule', tesseractModuleSchema);
export default TesseractModule;
