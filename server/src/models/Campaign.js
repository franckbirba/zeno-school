import mongoose from 'mongoose';

const campaignSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
    trim: true,
  },
  status: {
    type: String,
    enum: ['draft', 'active', 'paused', 'completed', 'archived'],
    default: 'draft',
  },

  // Target
  cursusId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Cursus',
  },
  promotionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Promotion',
  },

  // Period
  startDate: Date,
  endDate: Date,

  // Goals
  goals: [{
    name: String,
    type: {
      type: String,
      enum: ['number', 'percentage'],
      default: 'number',
    },
    target: Number,
    metric: String, // 'totalCandidates', 'femalePercentage', 'under25Percentage', 'acceptedCandidates', 'custom'
  }],

  // Channels
  channels: [{
    type: String,
    enum: ['linkedin', 'facebook', 'instagram', 'website', 'events', 'referral', 'whatsapp', 'sarbacane', 'email', 'other'],
  }],
  budget: {
    type: Number,
    default: 0,
  },

  // Admission process template
  processTemplateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AdmissionProcess',
  },

  // Team & owner
  teamId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },

  // Denormalized stats (updated by refresh endpoint / cron)
  stats: {
    totalLeads: { type: Number, default: 0 },
    totalCandidates: { type: Number, default: 0 },
    totalAdmitted: { type: Number, default: 0 },
    totalEnrolled: { type: Number, default: 0 },
    conversionRate: { type: Number, default: 0 },
    lastUpdated: Date,
  },

  // Metadata
  description: String,
  tags: [String],
}, {
  timestamps: true,
});

// Auto-generate slug from name before save
campaignSchema.pre('save', function(next) {
  if (this.isModified('name') || !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // remove accents
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    // Append short timestamp to avoid collisions
    if (this.isNew) {
      this.slug += `-${Date.now().toString(36)}`;
    }
  }
  next();
});

// Indexes
campaignSchema.index({ status: 1, startDate: -1 });
campaignSchema.index({ cursusId: 1, promotionId: 1 });
campaignSchema.index({ slug: 1 }, { unique: true });

const Campaign = mongoose.model('Campaign', campaignSchema);

export default Campaign;
