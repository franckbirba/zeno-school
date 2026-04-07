import mongoose from 'mongoose';

const sequenceStepSchema = new mongoose.Schema({
  day: { type: String, required: true }, // e.g. 'J+0', 'J+7'
  delayDays: { type: Number, default: 0 }, // numeric delay for automation
  action: { type: String, required: true }, // description
  actionType: {
    type: String,
    enum: ['send_email', 'send_whatsapp', 'send_sms', 'send_document', 'create_task', 'schedule_meeting', 'update_status', 'add_tag', 'notify_team', 'webhook', 'manual', ''],
    default: ''
  },
  templateId: String, // optional reference to email/whatsapp template
  automatable: { type: Boolean, default: false }, // can this step be automated?
  notes: String,
}, { _id: false });

const personaSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  icon: { type: String, default: 'Users' }, // lucide icon name
  color: { type: String, default: 'primary' },

  // Target characteristics
  channels: [String],
  painPoints: [String],
  triggers: [String], // engagement triggers

  // Automation sequence
  sequences: [sequenceStepSchema],

  // Persona targeting
  personaField: { type: String, required: true, unique: true }, // maps to candidate.persona
  targetRole: { type: String, enum: ['candidate', 'student', 'parent', 'partner', 'alumni', 'staff', 'b2b', 'all'], default: 'candidate' },

  // Linked automation
  automationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Automation' },

  // Status
  active: { type: Boolean, default: true },

  // Metadata
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, {
  timestamps: true,
});

personaSchema.index({ active: 1 });

const Persona = mongoose.model('Persona', personaSchema);
export default Persona;
