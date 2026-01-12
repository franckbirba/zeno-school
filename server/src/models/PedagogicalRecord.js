import mongoose from 'mongoose';

/**
 * Carnet de santé pédagogique - Suivi individuel des étudiants
 * Contient : commentaires, sanctions, convocations, points d'attention
 */
const pedagogicalRecordSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
  },

  // Commentaires pédagogiques
  comments: [{
    content: {
      type: String,
      required: true,
    },
    author: {
      type: String,
      required: true,
    },
    authorId: String,
    category: {
      type: String,
      enum: ['general', 'academic', 'behavior', 'progress', 'warning', 'positive'],
      default: 'general',
    },
    visibility: {
      type: String,
      enum: ['staff', 'teachers', 'all'],
      default: 'staff',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  }],

  // Sanctions disciplinaires
  sanctions: [{
    type: {
      type: String,
      enum: ['warning', 'exclusion_temporary', 'exclusion_definitive', 'work_service', 'other'],
      required: true,
    },
    reason: {
      type: String,
      required: true,
    },
    description: String,
    startDate: {
      type: Date,
      required: true,
    },
    endDate: Date,
    duration: String, // "3 jours", "1 semaine"
    author: {
      type: String,
      required: true,
    },
    authorId: String,
    status: {
      type: String,
      enum: ['active', 'completed', 'cancelled'],
      default: 'active',
    },
    notifiedStudent: {
      type: Boolean,
      default: false,
    },
    notifiedParents: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  }],

  // Convocations
  convocations: [{
    reason: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['disciplinary', 'academic', 'administrative', 'orientation', 'other'],
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    time: String,
    location: String,
    organizer: {
      type: String,
      required: true,
    },
    organizerId: String,
    attendees: [String], // Liste des participants prévus
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled', 'absent'],
      default: 'scheduled',
    },
    outcome: String, // Résultat de la convocation
    actionPlan: String, // Plan d'action décidé
    nextSteps: String,
    notifiedStudent: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  }],

  // Points d'attention / Signalements
  alerts: [{
    type: {
      type: String,
      enum: ['attendance', 'grades', 'behavior', 'health', 'financial', 'social', 'other'],
      required: true,
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    title: {
      type: String,
      required: true,
    },
    description: String,
    author: String,
    authorId: String,
    status: {
      type: String,
      enum: ['open', 'in_progress', 'resolved', 'archived'],
      default: 'open',
    },
    assignedTo: String,
    resolution: String,
    resolvedAt: Date,
    createdAt: {
      type: Date,
      default: Date.now,
    },
  }],

  // Suivi individualisé
  tracking: [{
    date: {
      type: Date,
      default: Date.now,
    },
    type: {
      type: String,
      enum: ['meeting', 'tutoring', 'counseling', 'mentoring', 'workshop', 'other'],
      required: true,
    },
    title: String,
    description: String,
    participants: [String],
    outcomes: String,
    recommendations: String,
    nextMeeting: Date,
    author: String,
    authorId: String,
  }],

  // Recommandations et plan d'accompagnement
  recommendations: {
    academic: [String],
    behavioral: [String],
    orientation: [String],
    support: [String],
  },

  // Métadonnées
  lastUpdatedBy: String,
  lastReviewDate: Date,
}, {
  timestamps: true,
});

// Indexes
pedagogicalRecordSchema.index({ studentId: 1 });
pedagogicalRecordSchema.index({ 'sanctions.status': 1 });
pedagogicalRecordSchema.index({ 'convocations.status': 1 });
pedagogicalRecordSchema.index({ 'alerts.status': 1 });

const PedagogicalRecord = mongoose.model('PedagogicalRecord', pedagogicalRecordSchema);

export default PedagogicalRecord;
