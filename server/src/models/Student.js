import mongoose from 'mongoose';
import { randomBytes } from 'crypto';
import { DEFAULT_TUITION_AMOUNT } from '../config/constants.js';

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
  preferredName: String, // Prénom préféré
  avatar: String, // Profile photo URL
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
  birthPlace: String, // Alias de birthCity pour compatibilité
  city: String, // Ville actuelle
  country: String, // Pays
  nationality: String,
  gender: {
    type: String,
    enum: ['M', 'F', 'Masculin', 'Féminin', 'Other', ''],
    default: '',
  },

  // Baccalauréat / Diplôme d'entrée
  bac: {
    type: String, // Bac, Équivalent, etc.
    series: String, // A1, D, Générale, etc.
    specialty: String,
    number: String, // Numéro d'inscription ou de table
    year: String,
    nationality: String,
    highSchool: {
      name: String,
      city: String,
      country: String,
    },
  },

  // Études supérieures antérieures
  higherEducation: {
    hasStudies: {
      type: Boolean,
      default: false,
    },
    program: String,
    diploma: String,
    university: {
      name: String,
      city: String,
      country: String,
    },
  },

  // Santé & Préférences
  allergies: String,
  sportsPreference: String,
  promotionId: {
    type: String,
    required: true,
  },
  promoName: String,
  section: String, // Section within promotion (A, B, C, etc.)
  status: {
    type: String,
    enum: [
      'active',        // Étudiant actif
      'inactive',      // Inactif temporairement
      'suspended',     // Suspendu (paiement, discipline)
      'abandoned',     // Abandon volontaire
      'withdrawn',     // Démission
      'transferred',   // Transfert vers autre école
      'excluded',      // Exclusion définitive
      'graduated',     // Diplômé
      'deferred',      // Report d'inscription
    ],
    default: 'active',
  },
  statusReason: String, // Raison du dernier changement de statut
  statusChangedAt: Date, // Date du dernier changement de statut
  statusHistory: [{
    status: String,
    reason: String,
    date: { type: Date, default: Date.now },
    changedBy: String, // Nom de l'utilisateur qui a fait le changement
  }],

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
    default: DEFAULT_TUITION_AMOUNT,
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

  // Représentant légal / pédagogique
  legalGuardian: {
    name: String,
    firstName: String,
    lastName: String,
    relation: String,
    relationship: String,
    job: String,
    occupation: String,
    email: String,
    phone: String,
  },

  // Représentant financier
  financialGuardian: {
    name: String,
    firstName: String,
    lastName: String,
    relation: String,
    relationship: String,
    job: String,
    occupation: String,
    email: String,
    phone: String,
  },

  // Métadonnées Fillout (traçabilité de l'inscription)
  fillout: {
    submissionId: String,
    lastUpdated: Date,
    status: String,
    airtableRecordId: String,
    url: String,
    networkId: String,
  },

  // Referral
  referralCode: {
    type: String,
    unique: true,
    sparse: true,
  },

  // Lien vers la fiche CRM (Candidate)
  candidateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Candidate',
  },

  // Internship / career readiness
  internshipSearchStatus: {
    type: Boolean,
    default: false,
  },
  // Computed skills derived from validated competencies in grades + module categories
  // Refreshed by /api/students/:id/compute-skills or on demand
  computedSkills: [{
    name: String,
    source: { type: String, enum: ['competency', 'module_category'] },
    score: Number, // average score across modules (0-20)
    validated: Boolean,
    moduleCount: Number, // how many modules contributed
  }],
  computedSkillsUpdatedAt: Date,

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
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Virtual: auto-generate avatar URL from student name if no custom avatar set
studentSchema.virtual('avatarUrl').get(function () {
  if (this.avatar) return this.avatar;
  const seed = encodeURIComponent(`${this.firstName || ''}${this.lastName || ''}`);
  return `https://api.dicebear.com/9.x/notionists-neutral/svg?seed=${seed}&size=128`;
});

// Auto-generate referral code if missing (M1: use crypto for collision resistance)
studentSchema.pre('save', function (next) {
  if (!this.referralCode) {
    const f = (this.firstName || 'XX').substring(0, 2).toUpperCase();
    const l = (this.lastName || 'XX').substring(0, 2).toUpperCase();
    const y = String(new Date().getFullYear()).slice(-2);
    const r = randomBytes(4).toString('hex').toUpperCase();
    this.referralCode = `${f}${l}${y}${r}`;
  }
  next();
});

// Indexes pour optimiser les recherches
// Note: email and matricule already have unique: true in schema (no need for duplicate index)
studentSchema.index({ promotionId: 1 });
studentSchema.index({ status: 1 });
studentSchema.index({ internshipSearchStatus: 1 });

const Student = mongoose.model('Student', studentSchema);

export default Student;
