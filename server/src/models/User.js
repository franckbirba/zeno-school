import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: function() {
      return this.authMethod !== 'microsoft' && this.authMethod !== 'google';
    },
  },
  // Authentication
  authMethod: {
    type: String,
    enum: ['password', 'microsoft', 'google'],
    default: 'password',
  },
  microsoftId: {
    type: String,
    sparse: true,
    unique: true,
  },
  googleId: {
    type: String,
    sparse: true,
    unique: true,
  },

  // Multi-provider auth (source of truth for new accounts)
  // Supports Google→Microsoft transition: student starts with Google (from candidacy),
  // admin links Microsoft later, Google gets disabled for Epitech programs
  authProviders: [{
    provider: { type: String, enum: ['google', 'microsoft'] },
    providerId: String,
    email: String,
    enabled: { type: Boolean, default: true },
    linkedAt: Date,
    linkedBy: String,
  }],
  firstName: {
    type: String,
    required: true,
  },
  lastName: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['admin', 'director', 'pedagogy', 'daf', 'admissions', 'staff', 'student', 'parent', 'candidate'],
    required: true,
  },
  phone: String,
  avatar: String,
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active',
  },

  // Team-based access (NEW: replaces role-based module access)
  // Slugs referencing Team documents (dynamic, no hardcoded enum)
  teams: [{ type: String }],

  // Granular rights for shared tools (NEW)
  rights: [{ type: String }],

  // Pedagogy team assignments (NEW: for smart routing)
  pedagogyAssignments: {
    promotions: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Promotion'
    }],
    cursuses: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cursus'
    }],
    students: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student'
    }], // Explicit individual assignments
  },

  // Student-specific fields
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
  },
  matricule: String,
  promotionId: String,

  // Permissions (legacy - use teams/rights instead)
  permissions: [{
    type: String,
  }],

  // Last login tracking
  lastLogin: Date,
  loginCount: {
    type: Number,
    default: 0,
  },

  // Settings
  preferences: {
    language: { type: String, default: 'fr' },
    theme: { type: String, default: 'light' },
    notifications: { type: Boolean, default: true },
  },
}, {
  timestamps: true,
});

// Virtual: active boolean derived from status (for frontend compatibility)
userSchema.virtual('active').get(function() {
  return this.status !== 'inactive' && this.status !== 'suspended';
});

// Ensure virtuals are included in toJSON/toObject
userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });

// Indexes
// Note: email already has unique: true in schema (no need for duplicate index)
userSchema.index({ role: 1 });
userSchema.index({ status: 1 });
userSchema.index({ studentId: 1 });

const User = mongoose.model('User', userSchema);

export default User;
