import mongoose from 'mongoose';

const internshipSchema = new mongoose.Schema({
  // === REFERENCES ===
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
    index: true,
  },
  partnerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Partner',
    index: true,
  },
  promotionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Promotion',
    required: true,
  },
  jobOfferId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobOffer',
  },

  // === INTERNSHIP DETAILS ===
  title: { type: String, required: true },
  description: String,

  company: {
    name: { type: String, required: true },
    address: String,
    city: String,
    country: { type: String, default: 'CI' },
    siret: String, // Or RCCM for CI
    supervisorName: { type: String, required: true },
    supervisorEmail: { type: String, required: true },
    supervisorPhone: String,
    supervisorTitle: String,
  },

  // === DATES ===
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  duration: Number, // weeks, auto-computed

  // === ACADEMIC CONTEXT ===
  yearLevel: {
    type: Number,
    enum: [1, 2, 3],
    required: true,
  },
  type: {
    type: String,
    enum: ['observation', 'application', 'end_of_studies'],
    required: true,
  },

  // === STATE MACHINE ===
  status: {
    type: String,
    enum: [
      'draft',
      'submitted',
      'school_review',
      'approved',
      'convention_sent',
      'student_signed',
      'company_signed',
      'director_signed',
      'active',
      'completed',
      'evaluation_pending',
      'evaluated',
      'cancelled',
      'rejected',
    ],
    default: 'draft',
    index: true,
  },
  statusHistory: [{
    from: String,
    to: String,
    changedBy: {
      userId: mongoose.Schema.Types.ObjectId,
      name: String,
    },
    reason: String,
    date: { type: Date, default: Date.now },
  }],

  // === CONVENTION (DocuSeal) ===
  convention: {
    contractSubmissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ContractSubmission',
    },
    templateId: Number,
    sentAt: Date,
    completedAt: Date,
    signedDocumentUrl: String,
  },

  // === ALERTS & DEADLINES ===
  conventionDeadline: Date, // startDate - alertDays
  alertLevel: {
    type: String,
    enum: ['none', 'green', 'orange', 'red'],
    default: 'none',
  },
  alertDismissed: { type: Boolean, default: false },

  // === EVALUATION ===
  evaluation: {
    companyRating: { type: Number, min: 1, max: 5 },
    companyComments: String,
    schoolRating: { type: Number, min: 1, max: 5 },
    schoolComments: String,
    studentReport: {
      url: String,
      s3Key: String,
      uploadedAt: Date,
    },
    evaluatedAt: Date,
    evaluatedBy: String,
  },

  // === REMUNERATION ===
  remuneration: {
    amount: Number,
    currency: { type: String, default: 'FCFA' },
    frequency: {
      type: String,
      enum: ['monthly', 'total', 'none'],
      default: 'none',
    },
  },

  // === METADATA ===
  notes: [{
    content: String,
    author: String,
    createdAt: { type: Date, default: Date.now },
  }],
  tags: [String],
  createdBy: {
    userId: mongoose.Schema.Types.ObjectId,
    name: String,
  },
}, { timestamps: true });

// ── Pre-save: auto-compute duration & conventionDeadline ────────
internshipSchema.pre('save', function (next) {
  if (this.startDate && this.endDate) {
    this.duration = Math.round((this.endDate - this.startDate) / (7 * 86400000));
  }
  if (this.startDate && this.yearLevel && !this.conventionDeadline) {
    const alertDays = this.yearLevel === 1 ? 45 : 60;
    this.conventionDeadline = new Date(this.startDate.getTime() - alertDays * 86400000);
  }
  next();
});

// ── State machine ───────────────────────────────────────────────
const ALLOWED_TRANSITIONS = {
  draft: ['submitted', 'cancelled'],
  submitted: ['school_review', 'cancelled'],
  school_review: ['approved', 'rejected'],
  approved: ['convention_sent', 'cancelled'],
  convention_sent: ['student_signed', 'cancelled'],
  student_signed: ['company_signed', 'cancelled'],
  company_signed: ['director_signed', 'cancelled'],
  director_signed: ['active'],
  active: ['completed', 'cancelled'],
  completed: ['evaluation_pending'],
  evaluation_pending: ['evaluated'],
};

internshipSchema.methods.transition = async function (newStatus, userId, userName, reason) {
  const allowed = ALLOWED_TRANSITIONS[this.status];
  if (!allowed || !allowed.includes(newStatus)) {
    throw new Error(`Transition invalide : ${this.status} → ${newStatus}`);
  }
  this.statusHistory.push({
    from: this.status,
    to: newStatus,
    changedBy: { userId, name: userName },
    reason,
    date: new Date(),
  });
  this.status = newStatus;
  return this.save();
};

internshipSchema.statics.ALLOWED_TRANSITIONS = ALLOWED_TRANSITIONS;

// ── Indexes ─────────────────────────────────────────────────────
internshipSchema.index({ studentId: 1, status: 1 });
internshipSchema.index({ promotionId: 1, yearLevel: 1 });
internshipSchema.index({ conventionDeadline: 1, status: 1 });
internshipSchema.index({ 'company.supervisorEmail': 1 });

const Internship = mongoose.model('Internship', internshipSchema);
export default Internship;
