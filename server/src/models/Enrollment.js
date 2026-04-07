import mongoose from 'mongoose';
import { ENROLLMENT_STEP_ORDER } from '../config/defaultEnrollmentConfig.js';

const guardianDataSchema = {
  firstName: String,
  lastName: String,
  email: String,
  phone: String,
  relationship: String,
  occupation: String,
  address: {
    street: String,
    city: String,
    country: String,
    postalCode: String,
  },
};

const enrollmentSchema = new mongoose.Schema({
  // References
  candidateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Candidate',
    required: true,
  },
  cursusId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Cursus',
    required: true,
  },
  promotionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Promotion',
  },

  // Snapshot of enrollmentConfig at creation time
  // Changes to cursus config don't affect in-progress enrollments
  config: mongoose.Schema.Types.Mixed,

  // Overall status
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed', 'abandoned', 'cancelled'],
    default: 'pending',
  },

  // Per-step completion tracking
  steps: {
    personal_info: {
      status: { type: String, enum: ['pending', 'in_progress', 'completed', 'skipped'], default: 'pending' },
      completedAt: Date,
      completedBy: String,
      data: mongoose.Schema.Types.Mixed,
    },
    documents: {
      status: { type: String, enum: ['pending', 'in_progress', 'completed', 'skipped'], default: 'pending' },
      completedAt: Date,
      completedBy: String,
      uploadedDocuments: [{
        type: { type: String },
        name: String,
        url: String,
        s3Key: String,
        uploadedAt: { type: Date, default: Date.now },
        status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
        validatedBy: String,
        validatedAt: Date,
        rejectionReason: String,
      }],
    },
    legal_guardian: {
      status: { type: String, enum: ['pending', 'in_progress', 'completed', 'skipped'], default: 'pending' },
      completedAt: Date,
      completedBy: String,
      skipReason: String,
      data: guardianDataSchema,
    },
    financial_guardian: {
      status: { type: String, enum: ['pending', 'in_progress', 'completed', 'skipped'], default: 'pending' },
      completedAt: Date,
      completedBy: String,
      skipReason: String,
      data: guardianDataSchema,
    },
    first_payment: {
      status: { type: String, enum: ['pending', 'in_progress', 'completed', 'skipped'], default: 'pending' },
      completedAt: Date,
      completedBy: String,
      skipReason: String,
      paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
      amount: Number,
      paidAmount: Number,
      deadline: Date,
    },
    contract: {
      status: { type: String, enum: ['pending', 'sent', 'partially_signed', 'completed', 'skipped'], default: 'pending' },
      completedAt: Date,
      skipReason: String,
      contractSubmissionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ContractSubmission' },
    },
    final_validation: {
      status: { type: String, enum: ['pending', 'completed'], default: 'pending' },
      completedAt: Date,
      completedBy: String,
      studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    },
  },

  // Candidate data snapshot (denormalized for display without populating)
  candidateSnapshot: {
    firstName: String,
    lastName: String,
    email: String,
    phone: String,
    program: String,
    birthDate: Date,
    googleId: String,
  },

  // Tracking
  assignedTo: String,
  startedAt: Date,
  completedAt: Date,
  abandonedAt: Date,
  abandonReason: String,

  // Notes
  notes: [{
    content: String,
    author: String,
    createdAt: { type: Date, default: Date.now },
  }],

  // Parent accounts created during enrollment
  parentAccountsCreated: {
    type: Boolean,
    default: false,
  },
  parentIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Parent',
  }],

}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Virtual: overall progress percentage (based on required steps only)
enrollmentSchema.virtual('progressPercentage').get(function () {
  if (!this.config?.steps) return 0;
  const requiredSteps = ENROLLMENT_STEP_ORDER.filter(key => {
    const stepConfig = this.config.steps[key];
    return stepConfig && stepConfig.required !== false;
  });
  if (requiredSteps.length === 0) return 100;
  const completedSteps = requiredSteps.filter(key => {
    const stepStatus = this.steps?.[key]?.status;
    return stepStatus === 'completed' || stepStatus === 'skipped';
  });
  return Math.round((completedSteps.length / requiredSteps.length) * 100);
});

// Virtual: current step (first non-completed required step)
enrollmentSchema.virtual('currentStep').get(function () {
  for (const key of ENROLLMENT_STEP_ORDER) {
    const stepConfig = this.config?.steps?.[key];
    if (!stepConfig || stepConfig.required === false) continue;
    const stepStatus = this.steps?.[key]?.status;
    if (stepStatus !== 'completed' && stepStatus !== 'skipped') return key;
  }
  return null;
});

// Indexes
enrollmentSchema.index({ candidateId: 1 });
enrollmentSchema.index({ cursusId: 1 });
enrollmentSchema.index({ promotionId: 1 });
enrollmentSchema.index({ status: 1 });
enrollmentSchema.index({ assignedTo: 1 });

const Enrollment = mongoose.model('Enrollment', enrollmentSchema);

export default Enrollment;
