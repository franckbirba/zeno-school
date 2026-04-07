import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  id: String,
  label: String,
  description: String,
  offset: Number, // Days from start
  duration: Number, // Days
  lead: String,
  status: {
    type: String,
    enum: ['not_started', 'in_progress', 'completed', 'blocked'],
    default: 'not_started',
  },
  dependencies: [String], // Array of task IDs this task depends on
  tags: [String],

  // Automation link — what happens when this task starts/completes
  automationType: {
    type: String,
    enum: ['none', 'auto', 'partial', 'manual'],
    default: 'none',
  },
  automationConfig: {
    automationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Automation' },
    triggeredOn: {
      type: String,
      enum: ['task_start', 'task_complete', 'task_overdue'],
    },
    delayMinutes: { type: Number, default: 0 }, // 0 = immediate
    description: String, // Human-readable: "Envoie un email de relance si DocuSeal non signé"
  },
}, { _id: false });

const categorySchema = new mongoose.Schema({
  id: String,
  label: String,
  color: String,
  tasks: [taskSchema],
}, { _id: false });

const planningTemplateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  icon: {
    type: String,
    default: '📋',
  },
  color: {
    type: String,
    default: '#8B5CF6',
  },
  duration: String, // e.g., "6 mois", "12 semaines"
  durationValue: Number,
  durationUnit: {
    type: String,
    enum: ['days', 'weeks', 'months'],
    default: 'months',
  },
  categories: [categorySchema],
  isActive: {
    type: Boolean,
    default: true,
  },
  isDefault: {
    type: Boolean,
    default: false,
  },
  usageCount: {
    type: Number,
    default: 0,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

// Indexes
planningTemplateSchema.index({ name: 1 });
planningTemplateSchema.index({ isActive: 1 });
planningTemplateSchema.index({ createdAt: -1 });

const PlanningTemplate = mongoose.model('PlanningTemplate', planningTemplateSchema);

export default PlanningTemplate;
