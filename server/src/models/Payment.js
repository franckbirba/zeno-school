import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  studentId: {
    type: String,
    required: true,
    index: true,
  },
  promotionId: String,
  amount: {
    type: Number,
    required: true,
  },
  currency: {
    type: String,
    default: 'FCFA',
  },
  type: {
    type: String,
    enum: ['tuition', 'registration', 'exam', 'certificate', 'other'],
    default: 'tuition',
  },
  method: {
    type: String,
    enum: ['cash', 'bank_transfer', 'mobile_money', 'check', 'card', 'other'],
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'validated', 'rejected', 'cancelled'],
    default: 'pending',
  },
  date: {
    type: Date,
    default: Date.now,
  },
  dueDate: Date,
  reference: {
    type: String,
    unique: true,
    sparse: true,
  },
  description: String,
  proofDocument: String,
  validatedBy: String,
  validatedAt: Date,
  notes: String,
}, {
  timestamps: true,
});

paymentSchema.index({ studentId: 1, date: -1 });
paymentSchema.index({ status: 1 });

const Payment = mongoose.model('Payment', paymentSchema);

export default Payment;
