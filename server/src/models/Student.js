import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  matricule: {
    type: String,
    required: true,
    unique: true,
  },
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
    required: true,
  },
  address: String,
  birthDate: Date,
  promotionId: {
    type: String,
    required: true,
  },
  promoName: String,
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active',
  },
  gpa: {
    type: Number,
    default: 0,
    min: 0,
    max: 4,
  },
  credits: {
    type: Number,
    default: 0,
  },
  totalCredits: {
    type: Number,
    default: 180,
  },
  attendanceRate: {
    type: Number,
    default: 100,
    min: 0,
    max: 100,
  },
  tuitionTotal: {
    type: Number,
    default: 3000000,
  },
  tuitionPaid: {
    type: Number,
    default: 0,
  },
  tuitionStatus: {
    type: String,
    enum: ['paid', 'partial', 'late'],
    default: 'late',
  },
  emergencyContact: String,
}, {
  timestamps: true,
});

// Indexes pour optimiser les recherches
studentSchema.index({ promotionId: 1 });
studentSchema.index({ status: 1 });
studentSchema.index({ email: 1 });
studentSchema.index({ matricule: 1 });

const Student = mongoose.model('Student', studentSchema);

export default Student;
