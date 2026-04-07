import mongoose from 'mongoose';

/**
 * Unified model for all social media content imported from Metricool.
 * Each platform stores its specific metrics in the flexible `metrics` field.
 */
const socialContentSchema = new mongoose.Schema({
  platform: {
    type: String,
    enum: ['instagram', 'linkedin', 'facebook', 'tiktok', 'youtube', 'gbp'],
    required: true,
    index: true,
  },
  externalId: String,
  title: { type: String, default: '' },
  content: { type: String, default: '' },
  url: String,
  imageUrl: String,
  date: { type: Date, required: true },
  type: String, // video, photo, album, reel, etc.

  // Platform-specific metrics (schemaless)
  metrics: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },

  source: { type: String, default: 'metricool' },
}, {
  timestamps: true,
  strict: false,
});

socialContentSchema.index({ platform: 1, date: -1 });
socialContentSchema.index(
  { platform: 1, externalId: 1 },
  { unique: true, partialFilterExpression: { externalId: { $exists: true, $ne: null } } },
);

const SocialContent = mongoose.model('SocialContent', socialContentSchema);

export default SocialContent;
