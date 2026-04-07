import mongoose from 'mongoose';

const trackingEventSchema = new mongoose.Schema({
  category: {
    type: String,
    required: true,
    enum: ['portal', 'email', 'whatsapp', 'ga4', 'system'],
    index: true,
  },
  action: {
    type: String,
    required: true,
    // e.g. 'page_view', 'form_step_complete', 'email_opened', 'wa_delivered', 'login', 'logout'
  },
  actorType: {
    type: String,
    enum: ['candidate', 'student', 'staff', 'anonymous'],
    default: 'anonymous',
  },
  actorId: {
    type: mongoose.Schema.Types.ObjectId,
    index: true,
  },
  actorEmail: String,
  campaignId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Campaign',
  },
  sessionId: String, // UUID per browser session
  metadata: mongoose.Schema.Types.Mixed, // Flexible payload per event type
  duration: Number, // milliseconds (for timed events)
  timestamp: {
    type: Date,
    default: Date.now,
  },
  userAgent: String,
  ip: String,
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 12 months
  },
}, {
  timestamps: false, // We use our own timestamp field
});

// Compound indexes for common queries
trackingEventSchema.index({ actorId: 1, category: 1, timestamp: -1 });
trackingEventSchema.index({ campaignId: 1, action: 1, timestamp: -1 });
trackingEventSchema.index({ sessionId: 1, timestamp: 1 });
trackingEventSchema.index({ category: 1, action: 1, timestamp: -1 });

// TTL index — auto-delete after expiresAt
trackingEventSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const TrackingEvent = mongoose.model('TrackingEvent', trackingEventSchema);

export default TrackingEvent;
