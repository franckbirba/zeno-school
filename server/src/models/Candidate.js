import mongoose from 'mongoose';

const candidateSchema = new mongoose.Schema({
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
  phone: String, // Not required - will be collected during application completion
  birthDate: Date,
  dateOfBirth: Date, // Alias for birthDate
  birthPlace: String, // Lieu de naissance
  nationality: String,
  address: String,
  city: String,
  country: String,
  postalCode: String,
  stage: {
    type: String,
    enum: ['lead', 'new', 'form-completed', 'preregistered', 'tests_sent', 'tests_passed', 'tests_failed', 'interview', 'admitted', 'enrolled', 'rejected'],
    default: 'lead',
  },
  gender: {
    type: String,
    enum: ['M', 'F', 'Masculin', 'Féminin', 'Feminin', 'other', ''],
  },
  age: Number,
  previousSchool: String,
  lastSchool: String, // Alias for previousSchool
  lastDiploma: String,
  graduationYear: String,
  motivation: String,
  currentSituation: String,
  englishLevel: String,
  decision: String,
  intake: String, // e.g. '2025-mars', '2025-sept', '2026-mars'
  contactId: String, // ID unique pour regrouper plusieurs candidatures d'une même personne
  campaignId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Campaign',
    index: true,
  },

  // Baccalauréat / Diplôme d'entrée
  bac: {
    bacType: String,  // type du bac (Bac, Licence, etc.) - renamed to avoid conflict
    series: String,
    specialty: String,
    number: String,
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

  // Référent légal / pédagogique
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

  // Parent/Tuteur (simplified fields for admission form)
  parentName: String,
  parentPhone: String,
  parentEmail: String,

  // Référent financier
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

  // Métadonnées Fillout
  fillout: {
    submissionId: String,
    lastUpdated: Date,
    status: String,
    airtableRecordId: String,
    url: String,
    networkId: String,
  },
  source: {
    type: String,
    enum: ['website', 'referral', 'event', 'social', 'partner', 'candidate_portal', 'other'],
  },

  // UTM tracking — captured from portal landing URL
  utm: {
    utm_source: String,    // e.g. 'google', 'instagram', 'qrcode', 'email'
    utm_medium: String,    // e.g. 'cpc', 'organic', 'qr', 'email'
    utm_campaign: String,  // e.g. 'jpo_mars_2026', 'rentrée_sept'
    utm_content: String,   // e.g. 'banner_hero', 'cta_footer'
    utm_term: String,      // e.g. keyword
    landingPage: String,   // pathname where the visitor first arrived
    capturedAt: Date,      // when the UTM was captured
  },
  // Referral tracking
  referralCode: {
    type: String,
    index: true,
    sparse: true,
  },
  prescriptorId: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'prescriptorType',
    index: true,
  },
  prescriptorType: {
    type: String,
    enum: ['Alumni', 'Student'],
  },

  // Marketing persona
  persona: {
    type: String, // matches Persona.personaField (e.g. 'student', 'parent', 'b2b', 'partner')
  },

  // Automation tags
  tags: [String],

  program: String, // Programme pour CETTE candidature (ex: 'coding-fullstack', 'security', etc.)
  programs: [String], // Liste de tous les programmes pour lesquels la personne a candidaté
  year: Number,
  score: {
    type: Number,
    min: 0,
    max: 100,
  },
  assignedTo: String,
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium',
  },
  notes: [
    {
      content: String,
      author: String,
      createdAt: { type: Date, default: Date.now },
    },
  ],
  testsSent: [
    {
      moduleId: String,
      moduleName: String,
      sentAt: { type: Date, default: Date.now },
      completedAt: Date,
      score: Number,
      status: {
        type: String,
        enum: ['pending', 'in_progress', 'completed', 'failed'],
        default: 'pending',
      },
    },
  ],
  interviews: [
    {
      type: {
        type: String,
        enum: ['motivation', 'technical', 'final', 'other'],
        default: 'motivation',
      },
      date: Date,
      time: String,
      location: String,
      interviewer: String,
      status: {
        type: String,
        enum: ['scheduled', 'confirmed', 'completed', 'attended', 'no_show', 'rescheduled', 'cancelled'],
        default: 'scheduled',
      },
      slotId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'InterviewSlot',
      },
      notes: mongoose.Schema.Types.Mixed, // Object with structured interview notes from InterviewSlot
      score: Number,
      outcome: String,
      scheduledAt: Date,
      completedAt: Date,
    },
  ],
  documents: [{
    type: {
      type: String,
      enum: ['id_card', 'birth_certificate', 'photo', 'diploma', 'transcript', 'motivation_letter', 'cv', 'other'],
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
  moodleUserId: String,
  // Champs Airtable pour les liens de RDV
  testDate: Date,
  interviewDate: Date,
  testLink: String,
  interviewLink: String,
  airtableId: String, // ID du record Airtable

  // Authentication fields
  authMethod: {
    type: String,
    enum: ['google', 'password', null],
    default: null,
  },
  googleId: {
    type: String,
    sparse: true,
    unique: true,
  },
  password: { type: String, select: false }, // Hashed password for candidate portal login (only for password auth)
  invitationToken: { type: String, select: false }, // Token from invitation email
  role: {
    type: String,
    default: 'candidate',
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'inactive', 'converted'],
    default: 'pending',
  },

  // Candidate portal completion tracking - REMOVED
  // Now using stage field and checking quizResults/interviews arrays directly

  // Interview invitation tracking
  interviewSlotsAvailable: {
    type: Boolean,
    default: false,
  },
  interviewInvitedAt: Date,
  interviewInvitedBy: String,
  interviewSessionId: String,

  // Submission tracking
  submittedAt: Date, // Date when candidate submitted their complete application

  // Form responses tracking
  formResponses: [{
    formId: String,
    surveyId: String,
    responseId: String,
    completedAt: Date,
    data: mongoose.Schema.Types.Mixed,
  }],

  // Quiz results tracking (summary only - detailed answers in TestResult collection)
  // data.resultId should reference TestResult._id for full answers/analysis
  quizResults: [{
    quizId: String,
    moodleQuizId: Number,
    completedAt: Date,
    score: Number,
    maxScore: Number,
    passed: Boolean,
    timeSpent: Number, // Temps passé en secondes
    data: mongoose.Schema.Types.Mixed, // Should include: { resultId: TestResult._id, quizType, attemptNumber }
  }],
}, {
  timestamps: true,
});

// Note: email already has unique: true in schema (no need for duplicate index)
candidateSchema.index({ stage: 1 });
candidateSchema.index({ program: 1, year: 1 });

const Candidate = mongoose.model('Candidate', candidateSchema);

export default Candidate;
