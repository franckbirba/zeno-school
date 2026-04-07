import mongoose from 'mongoose';

/**
 * Installment Model (Echeancier)
 *
 * Represents a planned payment installment in a student's payment schedule.
 * This is separate from Payment which represents actual money received.
 *
 * Use cases:
 * - Import payment schedules from CSV
 * - Track planned vs actual payments
 * - Allow accountant to adjust due dates
 * - Generate financial projections
 */
const installmentSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
    index: true,
  },
  promotionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Promotion',
  },
  academicYear: {
    type: String, // e.g., "2024-2025"
    required: true,
    index: true,
  },
  installmentNumber: {
    type: Number, // 1, 2, 3, 4... (versement 1, versement 2, etc.)
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  currency: {
    type: String,
    default: 'FCFA',
  },
  dueDate: {
    type: Date,
    required: true,
    index: true,
  },
  status: {
    type: String,
    enum: ['pending', 'paid', 'partial', 'late', 'cancelled'],
    default: 'pending',
    index: true,
  },
  paidAmount: {
    type: Number,
    default: 0,
  },
  paidDate: {
    type: Date,
  },
  // Reference to the Payment that covered this installment (if paid)
  paymentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payment',
  },
  // Track original due date if it was modified
  originalDueDate: {
    type: Date,
  },
  // Audit trail for modifications
  modifiedBy: {
    type: String,
  },
  modifiedAt: {
    type: Date,
  },
  notes: {
    type: String,
  },
  // Import metadata
  importBatchId: {
    type: String, // To track which import created this installment
  },
  importedAt: {
    type: Date,
  },
}, {
  timestamps: true, // createdAt, updatedAt
});

// Compound indexes for common queries
installmentSchema.index({ studentId: 1, academicYear: 1 });
installmentSchema.index({ studentId: 1, dueDate: 1 });
installmentSchema.index({ status: 1, dueDate: 1 });
installmentSchema.index({ academicYear: 1, status: 1 });

// Virtual to check if installment is overdue
installmentSchema.virtual('isOverdue').get(function() {
  if (this.status === 'paid' || this.status === 'cancelled') return false;
  return new Date() > this.dueDate;
});

// Virtual to calculate remaining amount
installmentSchema.virtual('remainingAmount').get(function() {
  return Math.max(0, this.amount - (this.paidAmount || 0));
});

// Pre-save hook to update status based on dates
installmentSchema.pre('save', function(next) {
  // Auto-update to 'late' if overdue and not paid
  if (this.status === 'pending' && new Date() > this.dueDate) {
    this.status = 'late';
  }
  // Store original due date on first modification
  if (this.isModified('dueDate') && !this.originalDueDate) {
    this.originalDueDate = this._original?.dueDate || this.dueDate;
  }
  next();
});

// Static method to get student's schedule summary
installmentSchema.statics.getStudentSummary = async function(studentId) {
  return this.aggregate([
    { $match: { studentId: new mongoose.Types.ObjectId(studentId) } },
    {
      $group: {
        _id: '$academicYear',
        totalExpected: { $sum: '$amount' },
        totalPaid: { $sum: '$paidAmount' },
        installmentCount: { $sum: 1 },
        paidCount: { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, 1, 0] } },
        lateCount: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } },
        pendingCount: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
      }
    },
    { $sort: { _id: -1 } }
  ]);
};

// Static method to get overdue installments
installmentSchema.statics.getOverdue = async function(filters = {}) {
  const query = {
    status: { $in: ['pending', 'late'] },
    dueDate: { $lt: new Date() },
    ...filters
  };
  return this.find(query)
    .populate('studentId', 'firstName lastName matricule')
    .populate('promotionId', 'name')
    .sort({ dueDate: 1 });
};

// Instance method to mark as paid
installmentSchema.methods.markAsPaid = function(paymentId, paidAmount, paidDate) {
  this.status = paidAmount >= this.amount ? 'paid' : 'partial';
  this.paidAmount = paidAmount;
  this.paidDate = paidDate || new Date();
  this.paymentId = paymentId;
  return this.save();
};

// Instance method to reschedule (move due date)
installmentSchema.methods.reschedule = function(newDueDate, modifiedBy, notes) {
  if (!this.originalDueDate) {
    this.originalDueDate = this.dueDate;
  }
  this.dueDate = newDueDate;
  this.modifiedBy = modifiedBy;
  this.modifiedAt = new Date();
  if (notes) {
    this.notes = (this.notes ? this.notes + '\n' : '') + `[${new Date().toISOString()}] ${notes}`;
  }
  // Reset late status if new date is in the future
  if (this.status === 'late' && new Date() < newDueDate) {
    this.status = 'pending';
  }
  return this.save();
};

const Installment = mongoose.model('Installment', installmentSchema);

export default Installment;
