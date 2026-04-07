import mongoose from 'mongoose';

const interventionSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['call', 'meeting', 'email', 'parent_contact', 'counseling', 'other'],
    required: true,
  },
  date: { type: Date, default: Date.now },
  notes: String,
  performedBy: String,
  outcome: String,
}, { _id: true });

const breakdownItemSchema = new mongoose.Schema({
  value: Number,   // raw 0-1
  weight: Number,  // e.g. 0.35
  weighted: Number, // value * weight * 100
}, { _id: false });

const dropoutAlertSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
    index: true,
  },
  promotionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Promotion',
    index: true,
  },

  // Current score (0 = no risk, 100 = max risk)
  score: { type: Number, required: true, min: 0, max: 100 },
  level: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true,
  },
  previousScore: Number,
  previousLevel: String,
  trend: {
    type: String,
    enum: ['improving', 'stable', 'worsening'],
    default: 'stable',
  },

  // Score breakdown (transparency for coaches)
  breakdown: {
    attendance: breakdownItemSchema,
    grades: breakdownItemSchema,
    payment: breakdownItemSchema,
    engagement: breakdownItemSchema,
    disciplinary: breakdownItemSchema,
    statusInstability: breakdownItemSchema,
  },

  // Action tracking
  status: {
    type: String,
    enum: ['new', 'acknowledged', 'intervention_planned', 'resolved', 'dismissed'],
    default: 'new',
  },
  assignedCoach: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  interventions: [interventionSchema],

  computedAt: { type: Date, default: Date.now },

  // Supersession chain — only latest matters
  isLatest: { type: Boolean, default: true, index: true },
}, { timestamps: true });

dropoutAlertSchema.index({ studentId: 1, isLatest: 1 });
dropoutAlertSchema.index({ level: 1, isLatest: 1 });
dropoutAlertSchema.index({ assignedCoach: 1, status: 1 });
dropoutAlertSchema.index({ promotionId: 1, level: 1, isLatest: 1 });

const DropoutAlert = mongoose.model('DropoutAlert', dropoutAlertSchema);
export default DropoutAlert;
