import mongoose from 'mongoose';

const partnerSchema = new mongoose.Schema({
  // Contact person
  contactFirstName: {
    type: String,
    required: true,
  },
  contactLastName: {
    type: String,
    required: true,
  },
  contactEmail: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  contactPhone: {
    type: String,
  },
  contactRole: {
    type: String, // "DRH", "Responsable formation", etc.
  },
  password: {
    type: String,
  },
  role: {
    type: String,
    default: 'partner',
  },
  // Magic link auth
  magicLinkToken: String,
  magicLinkExpiresAt: Date,
  // Company information
  companyName: {
    type: String,
    required: true,
  },
  companyType: {
    type: String,
    enum: ['company', 'startup', 'ngo', 'government', 'education', 'other'],
    default: 'company',
  },
  logo: {
    type: String,
  },
  industry: {
    type: String,
  },
  website: {
    type: String,
  },
  address: {
    street: String,
    city: String,
    country: String,
    postalCode: String,
  },
  // Partnership details
  partnershipType: {
    type: String,
    enum: ['internship', 'hiring', 'project', 'sponsorship', 'training', 'other'],
    default: 'internship',
  },
  activeOffers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobOffer', // You can create this model later
  }],
  // UTM tracking — captured from portal landing URL
  utm: {
    utm_source: String,
    utm_medium: String,
    utm_campaign: String,
    utm_content: String,
    utm_term: String,
    landingPage: String,
    capturedAt: Date,
  },
  // Account status
  status: {
    type: String,
    enum: ['active', 'inactive', 'pending', 'suspended'],
    default: 'pending', // Requires admin approval
  },
  emailVerified: {
    type: Boolean,
    default: false,
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  approvedAt: {
    type: Date,
  },
  lastLogin: {
    type: Date,
  },
  notes: {
    type: String,
  },
  tags: [String],
  deletedAt: {
    type: Date, // soft delete
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

// Index for faster queries

partnerSchema.index({ companyName: 1 });
partnerSchema.index({ status: 1 });
partnerSchema.index({ partnershipType: 1 });

const Partner = mongoose.model('Partner', partnerSchema);
export default Partner;
