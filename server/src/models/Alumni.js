import mongoose from 'mongoose';
import { randomBytes } from 'crypto';

const experienceSchema = new mongoose.Schema({
  position: {
    type: String,
    required: true,
  },
  company: {
    type: String,
    required: true,
  },
  contractType: {
    type: String,
    enum: ['CDI', 'CDD', 'Stage', 'Alternance', 'Freelance', 'Interim'],
    default: 'CDI',
  },
  sector: String,
  location: String,
  country: String,
  startDate: Date,
  endDate: Date,
  isCurrent: {
    type: Boolean,
    default: false,
  },
  description: String,
  skills: [String],
}, { timestamps: true });

const alumniSchema = new mongoose.Schema({
  id: {
    type: String,
    unique: true,
    sparse: true, // Allow null values for MongoDB-generated IDs
  },
  firstName: {
    type: String,
    required: true,
  },
  lastName: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  phone: String,
  linkedin: String,
  graduationYear: {
    type: Number,
    required: true,
  },
  promotion: String, // Promotion name
  promotionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Promotion',
  },
  currentPosition: String,
  company: String,
  sector: {
    type: String,
    default: 'Tech / Startups',
  },
  location: String,
  country: {
    type: String,
    default: 'CI',
  },
  bio: String,
  skills: [String],
  isMentor: {
    type: Boolean,
    default: false,
  },
  jobSearchStatus: {
    type: Boolean,
    default: false,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  achievements: [{
    title: String,
    description: String,
    date: Date,
    type: String,
  }],
  experiences: [experienceSchema],
  // Referral
  referralCode: {
    type: String,
    unique: true,
    sparse: true,
  },

  // Auto-import tracking
  autoImported: {
    type: Boolean,
    default: false,
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
  },
}, {
  timestamps: true,
});

// Auto-generate referral code if missing (M1: use crypto for collision resistance)
alumniSchema.pre('save', function (next) {
  if (!this.referralCode) {
    const f = (this.firstName || 'XX').substring(0, 2).toUpperCase();
    const l = (this.lastName || 'XX').substring(0, 2).toUpperCase();
    const y = String(this.graduationYear || new Date().getFullYear()).slice(-2);
    const r = randomBytes(4).toString('hex').toUpperCase();
    this.referralCode = `${f}${l}${y}${r}`;
  }
  next();
});

// Index for faster searches
alumniSchema.index({ firstName: 1, lastName: 1 });

alumniSchema.index({ graduationYear: 1 });
alumniSchema.index({ country: 1 });
alumniSchema.index({ isMentor: 1 });

const Alumni = mongoose.model('Alumni', alumniSchema);

export default Alumni;
