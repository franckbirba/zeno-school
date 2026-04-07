import mongoose from 'mongoose';

const utmLinkSchema = new mongoose.Schema({
  // Generated URL (full, with params)
  url: { type: String, required: true },
  baseUrl: { type: String, required: true },

  // UTM parameters
  utm_source: { type: String, required: true },
  utm_medium: { type: String, required: true },
  utm_campaign: { type: String, required: true },
  utm_content: String,
  utm_term: String,

  // Referral (optional)
  referralCode: String,

  // Context
  label: String, // Human-readable label for the link (e.g. "QR JPO Mars 2026")
  campaignId: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  // Stats (computed from Candidate UTM matches, not real-time clicks)
  stats: {
    leads: { type: Number, default: 0 },
    candidates: { type: Number, default: 0 },
    enrolled: { type: Number, default: 0 },
    lastUpdated: Date,
  },

  tags: [String],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

utmLinkSchema.index({ utm_source: 1, utm_medium: 1, utm_campaign: 1 });
utmLinkSchema.index({ campaignId: 1 });
utmLinkSchema.index({ createdBy: 1 });

const UTMLink = mongoose.model('UTMLink', utmLinkSchema);
export default UTMLink;
