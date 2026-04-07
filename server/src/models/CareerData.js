import mongoose from 'mongoose';

/**
 * CareerData Model
 * Stores reusable career-related data collected from user input
 * Types: company, jobTitle, sector, city, country, nationality
 */
const careerDataSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    // Open to all reference data types: company, jobTitle, sector, city, country, nationality,
    // eventType, deliveryMode, eventStatus, currency, language, contactType, section, program, etc.
    index: true,
  },
  value: {
    type: String,
    required: true,
    trim: true,
  },
  // Normalized value for search (lowercase, no accents)
  normalizedValue: {
    type: String,
    index: true,
  },
  // Usage count for sorting suggestions by popularity
  usageCount: {
    type: Number,
    default: 1,
  },
  // Additional metadata depending on type
  metadata: {
    // For countries: code (e.g., 'CI', 'FR')
    code: String,
    // For cities: country reference
    country: String,
    // For companies: sector, website, logo
    sector: String,
    website: String,
    // For any: description or additional info
    description: String,
  },
  // Who created this entry
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Compound index for unique type+value combinations
careerDataSchema.index({ type: 1, normalizedValue: 1 }, { unique: true });

// Text index for search
careerDataSchema.index({ value: 'text' });

// Pre-save hook to normalize value
careerDataSchema.pre('save', function(next) {
  if (this.value) {
    this.normalizedValue = this.value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, ''); // Remove accents
  }
  next();
});

// Static method to search by type
careerDataSchema.statics.search = async function(type, query, limit = 10) {
  const normalizedQuery = query
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  return this.find({
    type,
    isActive: true,
    normalizedValue: { $regex: normalizedQuery, $options: 'i' },
  })
    .sort({ usageCount: -1, value: 1 })
    .limit(limit)
    .select('value metadata usageCount');
};

// Static method to increment usage count
careerDataSchema.statics.incrementUsage = async function(type, value) {
  const normalizedValue = value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  return this.findOneAndUpdate(
    { type, normalizedValue },
    { $inc: { usageCount: 1 } },
    { new: true }
  );
};

// Static method to get or create
careerDataSchema.statics.getOrCreate = async function(type, value, metadata = {}, createdBy = null) {
  const normalizedValue = value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  let entry = await this.findOne({ type, normalizedValue });

  if (entry) {
    // Increment usage count
    entry.usageCount += 1;
    await entry.save();
  } else {
    // Create new entry
    entry = await this.create({
      type,
      value: value.trim(),
      normalizedValue,
      metadata,
      createdBy,
      usageCount: 1,
    });
  }

  return entry;
};

const CareerData = mongoose.model('CareerData', careerDataSchema);

export default CareerData;
