import mongoose from 'mongoose';

// Field validation rules
const validationSchema = new mongoose.Schema({
  required: { type: Boolean, default: false },
  minLength: Number,
  maxLength: Number,
  min: Number,
  max: Number,
  pattern: String, // regex pattern
  patternMessage: String, // custom error message for pattern
}, { _id: false });

// Conditional logic for show/hide
const conditionSchema = new mongoose.Schema({
  fieldId: String, // which field to check
  operator: { type: String, enum: ['equals', 'not_equals', 'contains', 'not_contains', 'greater_than', 'less_than', 'is_empty', 'is_not_empty'] },
  value: mongoose.Schema.Types.Mixed,
}, { _id: false });

// Options for select/radio/checkbox fields
const optionSchema = new mongoose.Schema({
  label: { type: String, required: true },
  value: { type: String, required: true },
  isCorrect: { type: Boolean, default: false }, // For quiz mode
}, { _id: false });

// Individual field definition
const fieldSchema = new mongoose.Schema({
  fieldId: { type: String, required: true }, // unique within form (e.g. 'q1', 'firstName')
  type: {
    type: String,
    required: true,
    enum: [
      'text', 'email', 'phone', 'number', 'date', 'textarea',
      'select', 'multiselect', 'radio', 'checkbox',
      'file', 'rating', 'scale', 'signature', 'address',
      'quiz',
      'section_header', 'divider', 'description',
    ],
  },
  label: { type: String, required: true },
  placeholder: String,
  helpText: String,
  defaultValue: mongoose.Schema.Types.Mixed,
  validation: validationSchema,
  options: [optionSchema], // for select, multiselect, radio, checkbox
  conditions: [conditionSchema], // show this field only when conditions are met
  // Quiz-specific
  points: { type: Number, default: 1 }, // points for this question in quiz mode
  explanation: String, // explanation shown after quiz answer
  // Quiz field-specific (embeds an existing Quiz)
  quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz' },
  requirePassing: { type: Boolean, default: false },
  minScore: { type: Number, default: 50 }, // percentage
  // Scale-specific
  scaleMin: { type: Number, default: 1 },
  scaleMax: { type: Number, default: 10 },
  scaleMinLabel: String,
  scaleMaxLabel: String,
  // File-specific
  acceptedFileTypes: [String], // e.g. ['image/*', '.pdf']
  maxFileSize: Number, // in MB
  // Layout
  width: { type: String, enum: ['full', 'half'], default: 'full' },
}, { _id: false });

// Page/section for multi-page forms
const pageSchema = new mongoose.Schema({
  pageId: { type: String, required: true },
  title: String,
  description: String,
  fields: [fieldSchema],
}, { _id: false });

// Main form schema
const formSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,

  // Form mode
  mode: {
    type: String,
    enum: ['form', 'quiz', 'survey'],
    default: 'form',
  },

  // Context & targeting
  context: {
    type: String,
    enum: ['admission', 'registration', 'satisfaction', 'campus_life', 'internship', 'alumni', 'event', 'feedback', 'nps', 'other'],
    default: 'other',
  },
  targetRole: {
    type: String,
    enum: ['candidate', 'student', 'parent', 'partner', 'alumni', 'staff', 'all'],
    default: 'all',
  },

  // Structure
  pages: [pageSchema],

  // Display settings
  displayMode: {
    type: String,
    enum: ['classic', 'typeform'], // classic = all fields, typeform = one at a time
    default: 'classic',
  },

  // Status
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft',
  },

  // Quiz-specific settings
  quiz: {
    duration: Number, // in seconds
    passingScore: { type: Number, min: 0, max: 100 }, // percentage
    maxAttempts: { type: Number, default: 1 },
    randomizeQuestions: { type: Boolean, default: false },
    randomizeChoices: { type: Boolean, default: false },
    showCorrectAnswers: { type: Boolean, default: true },
  },

  // Survey-specific settings
  survey: {
    triggerType: { type: String, enum: ['on_login', 'after_days', 'after_action', 'manual', 'scheduled'] },
    triggerDelay: Number, // days (for after_days)
    triggerAction: String, // action name (for after_action)
    frequencyCap: { type: String, enum: ['once', 'daily', 'weekly', 'monthly', 'per_session'] },
    displayType: { type: String, enum: ['popup', 'slide_in', 'full_screen'], default: 'slide_in' },
    startDate: Date,
    endDate: Date,
    allowAnonymous: { type: Boolean, default: false },
  },

  // Settings
  active: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
  required: { type: Boolean, default: false },
  deadline: Date,

  // Submission settings
  submitButtonText: { type: String, default: 'Soumettre' },
  successMessage: { type: String, default: 'Merci pour votre réponse !' },
  redirectUrl: String,

  // Metadata
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  lastModifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  // Statistics (auto-computed)
  stats: {
    totalResponses: { type: Number, default: 0 },
    completionRate: { type: Number, default: 0 },
    averageTime: { type: Number, default: 0 },
  },
}, {
  timestamps: true,
});

// Indexes
formSchema.index({ status: 1 });
formSchema.index({ context: 1 });
formSchema.index({ targetRole: 1 });
formSchema.index({ mode: 1 });
formSchema.index({ active: 1 });
formSchema.index({ order: 1 });

// Virtual: total field count
formSchema.virtual('fieldCount').get(function() {
  return this.pages?.reduce((count, page) => count + (page.fields?.length || 0), 0) || 0;
});

// Method: get all fields flattened
formSchema.methods.getAllFields = function() {
  return this.pages?.flatMap(page => page.fields || []) || [];
};

// Method: check if published
formSchema.methods.isPublished = function() {
  return this.status === 'published' && this.active;
};

const Form = mongoose.model('Form', formSchema);
export default Form;
