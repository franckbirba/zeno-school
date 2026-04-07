import mongoose from 'mongoose';

const trackingDailySummarySchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  action: {
    type: String,
    required: true,
  },
  campaignId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Campaign',
  },
  count: {
    type: Number,
    default: 0,
  },
  uniqueActors: {
    type: Number,
    default: 0,
  },
  avgDuration: Number,
  metadata: mongoose.Schema.Types.Mixed, // Aggregated data specific to action
}, {
  timestamps: true,
});

// Unique compound index to upsert daily summaries
trackingDailySummarySchema.index(
  { date: 1, category: 1, action: 1, campaignId: 1 },
  { unique: true }
);

const TrackingDailySummary = mongoose.model('TrackingDailySummary', trackingDailySummarySchema);

export default TrackingDailySummary;
