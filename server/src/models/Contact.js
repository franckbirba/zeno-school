import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema({
  // Informations de base
  firstName: {
    type: String,
    required: true,
  },
  lastName: {
    type: String,
    required: true,
  },
  preferredName: String, // Prénom préféré / Surnom
  email: {
    type: String,
    required: true,
    lowercase: true,
  },
  phone: String,
  alternatePhone: String,
  whatsapp: String, // Numéro WhatsApp spécifique

  // Type de contact
  type: {
    type: String,
    enum: ['student', 'parent', 'candidate', 'partner', 'lead', 'alumni', 'staff'],
    required: true,
  },

  // Informations personnelles (pour étudiants principalement)
  gender: {
    type: String,
    enum: ['M', 'F', 'Masculin', 'Féminin', 'other'],
  },
  birthDate: Date,
  birthPlace: String,
  nationality: String,
  studentNumber: String, // Numéro d'étudiant
  maritalStatus: {
    type: String,
    enum: ['single', 'married', 'divorced', 'widowed'],
  },

  // Baccalauréat / Diplôme d'entrée
  bac: {
    type: {
      type: String, // Bac, Équivalent, etc.
    },
    series: String, // A1, D, Générale, etc.
    specialty: String, // Spécialité
    number: String, // Numéro d'inscription ou de table
    year: String, // Année d'obtention
    nationality: String, // Nationalité du bac (Ivoirienne, Française, etc.)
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
    program: String, // Dénomination de la formation
    diploma: String, // Diplôme obtenu
    university: {
      name: String,
      city: String,
      country: String,
    },
  },

  // Santé & Préférences
  allergies: String, // Allergies particulières
  sportsPreference: String, // Préférence pour activités sportives

  // Statut
  status: {
    type: String,
    enum: ['active', 'inactive', 'archived'],
    default: 'active',
  },

  // Liens vers d'autres entités
  linkedTo: {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
    candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate' },
    parentOf: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }], // Pour les parents
  },

  // Informations supplémentaires
  company: String, // Pour les partenaires
  position: String, // Poste dans l'entreprise
  address: {
    street: String,
    city: String,
    country: String,
    postalCode: String,
  },

  // Préférences de communication
  preferredChannel: {
    type: String,
    enum: ['email', 'phone', 'whatsapp', 'sms'],
    default: 'email',
  },
  language: {
    type: String,
    default: 'fr',
  },

  // Tags et catégories
  tags: [String],
  source: String, // D'où vient le contact (website, event, referral, etc.)

  // Notes et historique
  notes: [{
    content: String,
    author: String,
    createdAt: { type: Date, default: Date.now },
  }],

  // Communications
  communications: [{
    type: {
      type: String,
      enum: ['email', 'whatsapp', 'sms', 'call', 'meeting', 'document'],
    },
    subject: String,
    content: String,
    direction: {
      type: String,
      enum: ['inbound', 'outbound'],
    },
    status: {
      type: String,
      enum: ['sent', 'delivered', 'read', 'replied', 'failed'],
    },
    documentUrl: String, // Pour les documents envoyés
    sentBy: String,
    date: { type: Date, default: Date.now },
  }],

  // Documents associés
  documents: [{
    name: String,
    type: String, // contract, invoice, report, etc.
    url: String,
    uploadedAt: { type: Date, default: Date.now },
    uploadedBy: String,
  }],

  // Documents administratifs (pour étudiants/candidats)
  administrativeDocuments: {
    identityCard: {
      status: { type: String, enum: ['pending', 'received', 'validated', 'missing'], default: 'missing' },
      url: String,
      uploadedAt: Date,
      expiryDate: Date,
    },
    proofOfAddress: {
      status: { type: String, enum: ['pending', 'received', 'validated', 'missing'], default: 'missing' },
      url: String,
      uploadedAt: Date,
    },
    baccalaureatCertificate: {
      status: { type: String, enum: ['pending', 'received', 'validated', 'missing'], default: 'missing' },
      url: String,
      uploadedAt: Date,
    },
    birthCertificate: {
      status: { type: String, enum: ['pending', 'received', 'validated', 'missing'], default: 'missing' },
      url: String,
      uploadedAt: Date,
    },
    photo: {
      status: { type: String, enum: ['pending', 'received', 'validated', 'missing'], default: 'missing' },
      url: String,
      uploadedAt: Date,
    },
    otherDocuments: [{
      name: String,
      status: { type: String, enum: ['pending', 'received', 'validated', 'missing'], default: 'missing' },
      url: String,
      uploadedAt: Date,
    }],
  },

  // Représentant légal / pédagogique
  legalGuardian: {
    name: String, // Nom complet (pour compatibilité Fillout)
    firstName: String,
    lastName: String,
    relation: String, // Pour compatibilité Fillout (père, mère, tuteur, etc.)
    relationship: String, // Alias de relation
    job: String, // Pour compatibilité Fillout
    occupation: String, // Alias de job
    email: String,
    phone: String,
    whatsapp: String,
    address: {
      street: String,
      city: String,
      country: String,
      postalCode: String,
    },
  },

  // Représentant financier (peut être différent du représentant légal)
  financialGuardian: {
    name: String, // Nom complet (pour compatibilité Fillout)
    firstName: String,
    lastName: String,
    relation: String, // Pour compatibilité Fillout
    relationship: String, // Alias de relation
    job: String, // Pour compatibilité Fillout
    occupation: String, // Alias de job
    email: String,
    phone: String,
    whatsapp: String,
    address: {
      street: String,
      city: String,
      country: String,
      postalCode: String,
    },
  },

  // Métadonnées Fillout (pour traçabilité)
  fillout: {
    submissionId: String,
    lastUpdated: Date,
    status: String,
    airtableRecordId: String,
    url: String, // URL de la soumission Fillout
    networkId: String,
  },

  // Métadonnées
  lastContactDate: Date,
  nextFollowUpDate: Date,
  assignedTo: String, // Staff member responsible

}, {
  timestamps: true,
});

// Indexes
contactSchema.index({ email: 1 });
contactSchema.index({ type: 1, status: 1 });
contactSchema.index({ 'linkedTo.studentId': 1 });
contactSchema.index({ 'linkedTo.candidateId': 1 });
contactSchema.index({ tags: 1 });

// Méthode virtuelle pour le nom complet
contactSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

const Contact = mongoose.model('Contact', contactSchema);

export default Contact;
