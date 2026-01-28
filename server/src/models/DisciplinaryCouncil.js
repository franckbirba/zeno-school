import mongoose from 'mongoose';

/**
 * Conseil de Discipline - Gestion des incidents et sanctions disciplinaires
 * Workflow: Incident → Planification → Convocations → Délibération → Décision → Appel
 */
const disciplinaryCouncilSchema = new mongoose.Schema({
  // Identifiant de session
  sessionCode: {
    type: String,
    unique: true,
  },

  // Incident déclencheur
  incident: {
    date: {
      type: Date,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    location: String,
    witnesses: [String],
    reportedBy: {
      type: String,
      required: true,
    },
    reportedById: mongoose.Schema.Types.ObjectId,
    reportedAt: {
      type: Date,
      default: Date.now,
    },
    evidence: [String], // Documents/preuves
    category: {
      type: String,
      enum: ['violence', 'cheating', 'harassment', 'theft', 'insubordination', 'absence', 'misconduct', 'degradation', 'other'],
      required: true,
    },
  },

  // Étudiant concerné
  student: {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    matricule: String,
    name: {
      type: String,
      required: true,
    },
    email: String,
    phone: String,
    program: String,
    promotion: String,
    promotionId: mongoose.Schema.Types.ObjectId,
  },

  // Planification du conseil
  scheduledDate: Date,
  startTime: String,
  location: String,

  // Convocations envoyées
  convocations: [{
    recipientType: {
      type: String,
      enum: ['student', 'parent', 'guardian', 'witness', 'staff'],
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    email: String,
    phone: String,
    relationship: String, // Pour parents: père, mère, tuteur
    sentAt: Date,
    method: {
      type: String,
      enum: ['email', 'sms', 'letter', 'phone'],
    },
    confirmed: {
      type: Boolean,
      default: false,
    },
    confirmedAt: Date,
    attended: {
      type: Boolean,
      default: false,
    },
    notes: String,
  }],

  // Commission disciplinaire
  commission: [{
    userId: mongoose.Schema.Types.ObjectId,
    name: {
      type: String,
      required: true,
    },
    email: String,
    role: {
      type: String,
      enum: ['president', 'member', 'secretary'],
      required: true,
    },
    present: {
      type: Boolean,
      default: false,
    },
    arrivedAt: Date,
  }],

  // Délibération
  deliberation: {
    studentStatement: String,
    parentStatement: String,
    witnessStatements: [{
      witness: String,
      statement: String,
    }],
    discussionSummary: String,
    mitigatingFactors: [String], // Circonstances atténuantes
    aggravatingFactors: [String], // Circonstances aggravantes
    previousIncidents: [{
      date: Date,
      description: String,
      sanction: String,
    }],
  },

  // Décision
  decision: {
    type: {
      type: String,
      enum: ['no_action', 'warning', 'blame', 'temporary_exclusion', 'definitive_exclusion', 'tig', 'other'],
    },
    details: String,
    duration: String, // Pour exclusions temporaires (ex: "3 jours")
    startDate: Date,
    endDate: Date,
    tigHours: Number, // Si TIG
    tigType: String, // Type de TIG
    conditions: [String],
    effectiveDate: Date,
    votingResult: {
      for: Number,
      against: Number,
      abstain: Number,
    },
    decidedAt: Date,
    decidedBy: [String],
  },

  // Procès-verbal
  minutes: {
    content: String,
    attachments: [String],
    signedBy: [{
      name: String,
      role: String,
      signedAt: Date,
    }],
    finalized: {
      type: Boolean,
      default: false,
    },
    finalizedAt: Date,
    finalizedBy: String,
  },

  // Procédure d'appel
  appeal: {
    eligible: {
      type: Boolean,
      default: true,
    },
    deadline: Date, // Date limite pour faire appel
    requested: {
      type: Boolean,
      default: false,
    },
    requestDate: Date,
    reason: String,
    documents: [String],
    reviewDate: Date,
    reviewCommission: [{
      name: String,
      role: String,
    }],
    outcome: {
      type: String,
      enum: ['pending', 'upheld', 'modified', 'overturned'],
    },
    newDecision: String,
    newDecisionDetails: String,
    closedAt: Date,
    closedBy: String,
  },

  // Statut du workflow
  status: {
    type: String,
    enum: [
      'incident_reported',    // Incident signalé
      'under_review',         // En cours d'examen
      'scheduled',            // Conseil planifié
      'convocations_sent',    // Convocations envoyées
      'in_progress',          // Conseil en cours
      'deliberation',         // En délibération
      'decided',              // Décision prise
      'minutes_pending',      // PV en attente
      'appealed',             // Appel en cours
      'closed'                // Clôturé
    ],
    default: 'incident_reported',
  },

  // Métadonnées
  createdBy: String,
  createdById: mongoose.Schema.Types.ObjectId,
  lastUpdatedBy: String,
  lastUpdatedById: mongoose.Schema.Types.ObjectId,
}, {
  timestamps: true,
});

// Indexes
disciplinaryCouncilSchema.index({ 'student.studentId': 1 });
disciplinaryCouncilSchema.index({ scheduledDate: 1, status: 1 });
disciplinaryCouncilSchema.index({ status: 1 });
disciplinaryCouncilSchema.index({ sessionCode: 1 });
disciplinaryCouncilSchema.index({ 'incident.date': 1 });
disciplinaryCouncilSchema.index({ 'incident.category': 1 });

// Générer le code de session avant sauvegarde
disciplinaryCouncilSchema.pre('save', function(next) {
  if (!this.sessionCode) {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    this.sessionCode = `CD-${year}-${random}`;
  }

  // Calculer la date limite d'appel (15 jours après décision)
  if (this.decision?.decidedAt && !this.appeal?.deadline) {
    const deadline = new Date(this.decision.decidedAt);
    deadline.setDate(deadline.getDate() + 15);
    this.appeal = this.appeal || {};
    this.appeal.deadline = deadline;
  }

  next();
});

const DisciplinaryCouncil = mongoose.model('DisciplinaryCouncil', disciplinaryCouncilSchema);

export default DisciplinaryCouncil;
