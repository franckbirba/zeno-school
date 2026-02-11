import mongoose from 'mongoose';

const pedagogicalTeamSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    trim: true
  },
  role: {
    type: String,
    required: true,
    enum: ['coordinator', 'teacher', 'tutor', 'supervisor', 'counselor'],
    default: 'teacher'
  },
  specialization: {
    type: String,
    trim: true
  },
  // Array of specializations/skills
  specializations: [{
    type: String,
    trim: true
  }],
  bio: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'on_leave'],
    default: 'active'
  },
  // Modules assigned to this team member
  moduleIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Module'
  }],
  // Promotions they work with
  promotionIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Promotion'
  }],
  // Profile image URL
  avatarUrl: {
    type: String
  },
  // Contract info
  contractType: {
    type: String,
    enum: ['permanent', 'contract', 'freelance', 'vacation'],
    default: 'permanent'
  },
  startDate: {
    type: Date
  },
  endDate: {
    type: Date
  },
  // Office/location info
  office: {
    type: String,
    trim: true
  },
  // Availability schedule (optional)
  availability: {
    type: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

// Indexes for faster queries
pedagogicalTeamSchema.index({ email: 1 });
pedagogicalTeamSchema.index({ role: 1 });
pedagogicalTeamSchema.index({ status: 1 });
pedagogicalTeamSchema.index({ lastName: 1, firstName: 1 });

// Virtual for full name
pedagogicalTeamSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for modules count
pedagogicalTeamSchema.virtual('modulesCount').get(function() {
  return this.moduleIds?.length || 0;
});

// Ensure virtuals are included in JSON output
pedagogicalTeamSchema.set('toJSON', { virtuals: true });
pedagogicalTeamSchema.set('toObject', { virtuals: true });

const PedagogicalTeam = mongoose.model('PedagogicalTeam', pedagogicalTeamSchema);

export default PedagogicalTeam;
