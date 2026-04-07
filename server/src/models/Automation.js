import mongoose from 'mongoose';

const automationActionSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: [
      'send_email', 'send_whatsapp', 'send_sms',
      'update_status', 'add_tag', 'remove_tag', 'assign_to',
      'notify_team', 'create_task',
      'webhook', 'wait', 'delay',
      'condition', 'conditional',
      'generate_document',  // Generate PDF via DocuSeal template
      'add_to_channel',     // Add user to Teams/WhatsApp channel
    ],
  },
  name: String,
  order: { type: Number, default: 0 },
  enabled: { type: Boolean, default: true },
  delay: { type: Number, default: 0 }, // minutes to wait before executing
  config: mongoose.Schema.Types.Mixed, // type-specific config
  // For conditions: { field, operator, value, trueActions: [], falseActions: [] }
}, { _id: true });

const automationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: String,
  status: {
    type: String,
    enum: ['draft', 'active', 'paused', 'archived'],
    default: 'draft',
  },

  // Trigger
  trigger: {
    type: {
      type: String,
      required: true,
      enum: [
        'status_change', 'date_reached', 'field_updated',
        'form_submitted', 'payment_received', 'document_signed',
        'score_threshold', 'manual', 'webhook_received',
        // New: retro-planning task lifecycle triggers
        'task_started',       // RetroTask status → in_progress
        'task_completed',     // RetroTask status → completed
        'task_overdue',       // RetroTask past due date & not completed
        // New: document state triggers
        'document_not_signed', // DocuSeal envelope not signed after X days
        'completion_check',    // Entity completion % below threshold
      ],
    },
    config: mongoose.Schema.Types.Mixed,
    // e.g., { fromStatus: 'new', toStatus: 'form-completed' } for status_change
    // e.g., { field: 'score', operator: 'gte', value: 75 } for score_threshold
  },

  // Actions (ordered sequence)
  actions: [automationActionSchema],

  // Scope
  entityType: {
    type: String,
    enum: ['candidate', 'student', 'contact', 'enrollment', 'retro_task', 'event', 'internship'],
    default: 'candidate',
  },
  campaignId: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign' },

  // Stats
  stats: {
    totalExecutions: { type: Number, default: 0 },
    successfulExecutions: { type: Number, default: 0 },
    failedExecutions: { type: Number, default: 0 },
    lastExecutedAt: Date,
  },

  // Ownership
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },

  tags: [String],
}, { timestamps: true });

automationSchema.index({ status: 1, 'trigger.type': 1 });
automationSchema.index({ entityType: 1, status: 1 });
automationSchema.index({ campaignId: 1 });

const Automation = mongoose.model('Automation', automationSchema);
export default Automation;
