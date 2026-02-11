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
  preferredName: String, // Prénom préféré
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
// Note: email and matricule already have unique: true in schema (no need for duplicate index)
studentSchema.index({ promotionId: 1 });
studentSchema.index({ status: 1 });

const Student = mongoose.model('Student', studentSchema);

export default Student;
