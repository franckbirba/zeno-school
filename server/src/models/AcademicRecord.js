import mongoose from 'mongoose';

const academicRecordSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
    index: true,
  },
  matricule: {
    type: String,
    required: true,
    index: true,
  },
  academicYear: {
    type: String,
    required: true, // Format: "2018/2019"
  },
  yearLevel: {
    type: Number,
    required: true, // 1, 2, 3, etc.
  },
  promotionId: {
    type: String,
    required: true,
    index: true,
  },
  promotionName: {
    type: String,
    required: true,
  },
  section: String, // Section within promotion (A, B, C, etc.)
  program: {
    type: String,
    required: true, // Bachelor, Master, Coding, etc.
  },
  city: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['active', 'suspended', 'inactive', 'graduated', 'dismissed'],
    default: 'active',
  },
  pedagogicalStatus: String, // Statut péda
  gpa: {
    type: Number,
    default: 0,
    min: 0,
    max: 4,
  },
  creditsEarned: {
    type: Number,
    default: 0,
  },
  attendanceRate: {
    type: Number,
    default: 100,
    min: 0,
    max: 100,
  },
  decision: {
    type: String, // Décision CC (Conseil de Classe)
  },

  // Après Epitech (pour les diplômés)
  afterEpitech: {
    situation: String, // Type d'occupation
    domain: String, // Domaine expertise
    sector: String, // Secteur d'activité
    income: Number, // Revenu
    contractType: String, // Type de contrat
    exitProfile: String, // Profil de sortie
  },

  notes: String,
}, {
  timestamps: true,
});

// Indexes for efficient queries
academicRecordSchema.index({ studentId: 1, academicYear: 1 });
academicRecordSchema.index({ promotionId: 1, academicYear: 1 });
academicRecordSchema.index({ matricule: 1, academicYear: 1 });

const AcademicRecord = mongoose.model('AcademicRecord', academicRecordSchema);

export default AcademicRecord;
