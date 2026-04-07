import mongoose from 'mongoose';

const actionResultSchema = new mongoose.Schema({
  actionId: mongoose.Schema.Types.ObjectId,
  actionType: String,
  status: {
    type: String,
    enum: ['pending', 'running', 'completed', 'failed', 'skipped'],
  },
  startedAt: Date,
  completedAt: Date,
  result: mongoose.Schema.Types.Mixed, // action-specific result
  error: String,
}, { _id: true });

const executionSchema = new mongoose.Schema({
  automationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Automation',
    required: true,
  },
  entityType: String,
  entityId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  }, // candidate/student/contact ID

  status: {
    type: String,
    enum: ['running', 'completed', 'failed', 'cancelled'],
    default: 'running',
  },
  triggerData: mongoose.Schema.Types.Mixed, // what triggered this execution

  actionResults: [actionResultSchema],

  startedAt: { type: Date, default: Date.now },
  completedAt: Date,

  error: String,
}, { timestamps: true });

executionSchema.index({ automationId: 1, status: 1, createdAt: -1 });
executionSchema.index({ entityId: 1, createdAt: -1 });

const AutomationExecution = mongoose.model('AutomationExecution', executionSchema);
export default AutomationExecution;
