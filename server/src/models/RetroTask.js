import mongoose from 'mongoose';

const retroTaskSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'RetroProject',
    required: true,
  },
  categoryName: String,
  categoryColor: String,
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: String,
  lead: String,
  assignees: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  status: {
    type: String,
    enum: ['non démarré', 'en cours', 'terminé', 'bloqué', 'en retard'],
    default: 'non démarré',
  },
  startDate: Date,
  endDate: Date,
  dependencies: [String],
  tags: [String],

  // Automation link — inherited from template, editable per instance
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
    delayMinutes: { type: Number, default: 0 },
    description: String,
    lastExecutedAt: Date,
    executionCount: { type: Number, default: 0 },
  },

  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium',
  },
  estimatedHours: {
    type: Number,
    default: 0,
  },
  actualHours: {
    type: Number,
    default: 0,
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

retroTaskSchema.index({ projectId: 1, status: 1 });
retroTaskSchema.index({ projectId: 1 });

retroTaskSchema.set('toJSON', { virtuals: true });
retroTaskSchema.set('toObject', { virtuals: true });

const RetroTask = mongoose.model('RetroTask', retroTaskSchema);
export default RetroTask;
