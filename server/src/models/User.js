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
      return this.authMethod !== 'microsoft';
    },
  },
  // Authentication
  authMethod: {
    type: String,
    enum: ['password', 'microsoft'],
    default: 'password',
  },
  microsoftId: {
    type: String,
    sparse: true, // Allow multiple null values
    unique: true, // But unique when not null
  },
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
    enum: ['admin', 'director', 'pedagogical_manager', 'academic_advisor', 'admissions_manager', 'finance_manager', 'hr_manager', 'operations_manager', 'staff', 'student'],
    required: true,
  },
  phone: String,
  avatar: String,
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active',
  },

  // Student-specific fields
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
  },
  matricule: String,
  promotionId: String,

  // Permissions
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

// Indexes
// Note: email already has unique: true in schema (no need for duplicate index)
userSchema.index({ role: 1 });
userSchema.index({ status: 1 });
userSchema.index({ studentId: 1 });

const User = mongoose.model('User', userSchema);

export default User;
