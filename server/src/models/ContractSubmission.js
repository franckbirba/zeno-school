import mongoose from 'mongoose';

/**
 * ContractSubmission - Tracks multi-signer document submissions
 *
 * This model provides:
 * 1. Full tracking of who needs to sign and their status
 * 2. Association with students, candidates, or contacts
 * 3. Notification preferences per submission
 * 4. Audit trail of all signature events
 */
const contractSubmissionSchema = new mongoose.Schema({
  // DocuSeal reference
  docuseal: {
    submissionId: { type: Number, required: true, unique: true },
    templateId: { type: Number, required: true },
    templateName: String,
    slug: String,
  },

  // Document info
  name: { type: String, required: true },
  description: String,
  category: {
    type: String,
    enum: ['admission', 'enrollment', 'partnership', 'internship', 'employment', 'other'],
    default: 'other',
  },

  // Overall status
  status: {
    type: String,
    enum: ['pending', 'draft', 'sent', 'partially_signed', 'completed', 'expired', 'cancelled'],
    default: 'pending',
  },

  // Signers with their individual status
  signers: [{
    // DocuSeal submitter info
    submitterId: Number,
    submitterSlug: String,
    submitterUuid: String,
    role: { type: String, required: true }, // e.g., "Étudiant", "Représentant Légal", "Directeur"

    // Contact info
    email: { type: String, required: true },
    name: String,
    phone: String,

    // Association (who is this signer?)
    associationType: {
      type: String,
      enum: ['student', 'candidate', 'contact', 'staff', 'external'],
    },
    associationId: mongoose.Schema.Types.ObjectId,
    associationName: String,

    // Signature status
    status: {
      type: String,
      enum: ['pending', 'sent', 'opened', 'completed', 'declined'],
      default: 'pending',
    },

    // Timestamps
    sentAt: Date,
    openedAt: Date,
    completedAt: Date,
    declinedAt: Date,
    declineReason: String,

    // Signing link (for manual resend)
    signingUrl: String,

    // Order in signing sequence (0 = simultaneous, 1+ = sequential)
    order: { type: Number, default: 0 },
  }],

  // Primary association (main recipient - usually student or candidate)
  primaryAssociation: {
    type: {
      type: String,
      enum: ['student', 'candidate', 'contact'],
    },
    id: mongoose.Schema.Types.ObjectId,
    name: String,
    email: String,
    matricule: String,
    promotionId: mongoose.Schema.Types.ObjectId,
    promotionName: String,
  },

  // Link to internship (for convention tripartite)
  internshipId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Internship',
    index: true,
    sparse: true,
  },

  // Source of the submission
  source: {
    type: {
      type: String,
      enum: ['admissions_pipeline', 'crm', 'bulk_send', 'manual', 'api', 'internship_convention'],
      default: 'manual',
    },
    pipelineStage: String, // If from admissions pipeline
    campaignId: mongoose.Schema.Types.ObjectId, // If from bulk send
  },

  // Notification settings
  notifications: {
    notifyOnEachSignature: { type: Boolean, default: true },
    notifyOnCompletion: { type: Boolean, default: true },
    notifyOnDecline: { type: Boolean, default: true },
    reminderEnabled: { type: Boolean, default: true },
    reminderDays: { type: Number, default: 3 }, // Days before sending reminder
    notifyEmails: [String], // Additional emails to notify (e.g., admissions team)
  },

  // Completion info
  completedAt: Date,
  signedDocumentUrl: String,
  signedDocumentMinioKey: String,

  // Expiration
  expiresAt: Date,

  // Audit log
  events: [{
    type: {
      type: String,
      enum: [
        'created', 'sent', 'resent', 'opened', 'signed',
        'declined', 'completed', 'expired', 'cancelled',
        'reminder_sent', 'notification_sent', 'invitations_sent'
      ],
      required: true,
    },
    signerEmail: String,
    signerRole: String,
    performedBy: {
      userId: mongoose.Schema.Types.ObjectId,
      name: String,
      email: String,
    },
    timestamp: { type: Date, default: Date.now },
    details: mongoose.Schema.Types.Mixed,
  }],

  // Metadata
  metadata: mongoose.Schema.Types.Mixed,
  tags: [String],

  // Created by
  createdBy: {
    userId: mongoose.Schema.Types.ObjectId,
    name: String,
    email: String,
  },

}, { timestamps: true });

// Indexes

contractSubmissionSchema.index({ status: 1 });
contractSubmissionSchema.index({ 'signers.email': 1 });
contractSubmissionSchema.index({ 'signers.status': 1 });
contractSubmissionSchema.index({ 'primaryAssociation.id': 1 });
contractSubmissionSchema.index({ createdAt: -1 });

// Virtual: check if all signers have completed
contractSubmissionSchema.virtual('isFullyCompleted').get(function() {
  return this.signers.every(s => s.status === 'completed');
});

// Virtual: count completed signatures
contractSubmissionSchema.virtual('completedCount').get(function() {
  return this.signers.filter(s => s.status === 'completed').length;
});

// Virtual: count pending signatures
contractSubmissionSchema.virtual('pendingCount').get(function() {
  return this.signers.filter(s => s.status !== 'completed' && s.status !== 'declined').length;
});

// Method: update signer status
// identifier can be: { submitterId: number } or { email: string } or { email, role }
contractSubmissionSchema.methods.updateSignerStatus = async function(identifier, newStatus, details = {}) {
  let signer = null;

  // Support both old (email string) and new (object) signature for backwards compatibility
  if (typeof identifier === 'string') {
    // Old signature: updateSignerStatus(email, status, details)
    signer = this.signers.find(s => s.email === identifier);
  } else if (typeof identifier === 'object') {
    // New signature: updateSignerStatus({ submitterId, email, role }, status, details)
    if (identifier.submitterId) {
      signer = this.signers.find(s => s.submitterId === identifier.submitterId);
    }
    if (!signer && identifier.email && identifier.role) {
      signer = this.signers.find(s => s.email === identifier.email && s.role === identifier.role);
    }
    if (!signer && identifier.email) {
      signer = this.signers.find(s => s.email === identifier.email);
    }
  }

  if (!signer) return false;
  const email = signer.email; // For event logging

  const previousStatus = signer.status;
  signer.status = newStatus;

  // Update timestamps based on status
  switch (newStatus) {
    case 'sent':
      signer.sentAt = new Date();
      break;
    case 'opened':
      signer.openedAt = new Date();
      break;
    case 'completed':
      signer.completedAt = new Date();
      break;
    case 'declined':
      signer.declinedAt = new Date();
      signer.declineReason = details.reason;
      break;
  }

  // Add event
  this.events.push({
    type: newStatus === 'completed' ? 'signed' : newStatus,
    signerEmail: email,
    signerRole: signer.role,
    timestamp: new Date(),
    details: { previousStatus, ...details },
  });

  // Check if all signers completed
  if (this.signers.every(s => s.status === 'completed')) {
    this.status = 'completed';
    this.completedAt = new Date();
    this.events.push({
      type: 'completed',
      timestamp: new Date(),
      details: { allSignersCompleted: true },
    });
  } else if (this.signers.some(s => s.status === 'completed')) {
    this.status = 'partially_signed';
  }

  await this.save();
  return true;
};

// Static: find by DocuSeal submission ID
contractSubmissionSchema.statics.findByDocusealId = function(submissionId) {
  return this.findOne({ 'docuseal.submissionId': submissionId });
};

// Static: find pending contracts for a signer email
contractSubmissionSchema.statics.findPendingForSigner = function(email) {
  return this.find({
    'signers.email': email,
    'signers.status': { $nin: ['completed', 'declined'] },
    status: { $nin: ['completed', 'cancelled', 'expired'] },
  }).sort({ createdAt: -1 });
};

// Static: get dashboard stats
contractSubmissionSchema.statics.getDashboardStats = async function(filters = {}) {
  const match = {};
  if (filters.createdById) match['createdBy.userId'] = filters.createdById;
  if (filters.startDate) match.createdAt = { $gte: new Date(filters.startDate) };
  if (filters.endDate) {
    match.createdAt = match.createdAt || {};
    match.createdAt.$lte = new Date(filters.endDate);
  }

  const stats = await this.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  const result = {
    total: 0,
    pending: 0,
    sent: 0,
    partially_signed: 0,
    completed: 0,
    expired: 0,
    cancelled: 0,
  };

  stats.forEach(s => {
    result[s._id] = s.count;
    result.total += s.count;
  });

  return result;
};

// Static: get contracts needing reminders
contractSubmissionSchema.statics.getNeedingReminder = async function() {
  const now = new Date();

  return this.find({
    status: { $in: ['sent', 'partially_signed'] },
    'notifications.reminderEnabled': true,
    $or: [
      // Never reminded, created more than X days ago
      {
        'events.type': { $ne: 'reminder_sent' },
        createdAt: { $lt: new Date(now - this.notifications?.reminderDays * 24 * 60 * 60 * 1000 || 3 * 24 * 60 * 60 * 1000) },
      },
      // Reminded, but more than X days since last reminder
      // (This would need more complex logic with $expr)
    ],
  });
};

const ContractSubmission = mongoose.model('ContractSubmission', contractSubmissionSchema);

export default ContractSubmission;
