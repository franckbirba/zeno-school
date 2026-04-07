import mongoose from 'mongoose';

const parentSchema = new mongoose.Schema({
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
  phone: {
    type: String,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    default: 'parent',
  },
  // Relations
  students: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
  }],
  // Contact preferences
  preferredLanguage: {
    type: String,
    enum: ['fr', 'en'],
    default: 'fr',
  },
  notifications: {
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: false },
    whatsapp: { type: Boolean, default: false },
  },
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
    enum: ['active', 'inactive', 'suspended'],
    default: 'active',
  },
  emailVerified: {
    type: Boolean,
    default: false,
  },
  googleId: String,
  authMethod: { type: String, default: 'google' },
  lastLogin: {
    type: Date,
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

parentSchema.index({ students: 1 });
parentSchema.index({ status: 1 });

const Parent = mongoose.model('Parent', parentSchema);
export default Parent;
