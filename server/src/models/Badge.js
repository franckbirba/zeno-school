import mongoose from 'mongoose';

const badgeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  description: String,
  xp: {
    type: Number,
    default: 100,
  },
  rarity: {
    type: String,
    enum: ['common', 'uncommon', 'rare', 'epic', 'legendary'],
    default: 'common',
  },
  category: {
    type: String,
    enum: ['HACKATHON', 'COMPETITION', 'CERTIFICATION', 'CHALLENGE', 'MILESTONE', 'ACADEMIC', 'SOCIAL'],
    default: 'MILESTONE',
  },
  icon: {
    type: String,
    default: 'Award',
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  criteria: {
    type: String,
    description: String,
  },
}, {
  timestamps: true,
});

// Index for faster searches
badgeSchema.index({ name: 1 });
badgeSchema.index({ category: 1 });
badgeSchema.index({ rarity: 1 });

const Badge = mongoose.model('Badge', badgeSchema);

export default Badge;
