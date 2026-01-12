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
  birthCity: String,
  city: String, // Ville actuelle
  country: String, // Pays
  nationality: String,
  gender: {
    type: String,
    enum: ['M', 'F', 'Other', ''],
    default: '',
  },
  promotionId: {
    type: String,
    required: true,
  },
  promoName: String,
  section: String, // Section within promotion (A, B, C, etc.)
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended', 'graduated', 'dismissed'],
    default: 'active',
  },

  // Bourses
  scholarship: {
    hasScholarship: {
      type: Boolean,
      default: false,
    },
    amount: {
      type: Number,
      default: 0,
    },
    institution: String,
  },

  // Démission
  dismissal: {
    date: Date,
    reason: String,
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

  // Lien vers la fiche CRM (Candidate)
  candidateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Candidate',
  },

  // Documents administratifs
  documents: [{
    type: {
      type: String,
      enum: ['id_card', 'birth_certificate', 'photo', 'diploma', 'transcript', 'medical', 'other'],
      required: true,
    },
    name: String,
    url: String,
    s3Key: String,
    uploadedAt: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    validatedBy: String,
    validatedAt: Date,
    rejectionReason: String,
  }],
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
