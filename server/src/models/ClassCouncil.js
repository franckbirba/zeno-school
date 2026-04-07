import mongoose from 'mongoose';

/**
 * Conseil de Classe - Sessions de délibération par promotion
 * Gère les décisions de passage, redoublement, mentions, etc.
 */
const classCouncilSchema = new mongoose.Schema({
  // Identifiant de session
  sessionCode: {
    type: String,
    unique: true,
  },

  // Contexte académique
  academicYear: {
    type: String,
    required: true,
  },
  semester: {
    type: Number,
    required: true,
  },
  promotionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Promotion',
  },
  promotionName: String,
  program: String,

  // Planification
  scheduledDate: {
    type: Date,
    required: true,
  },
  startTime: String,
  endTime: String,
  roomId: { type: String, ref: 'Room' },
  location: String,

  // Président de séance
  president: {
    name: String,
    userId: mongoose.Schema.Types.ObjectId,
  },

  // Participants
  attendees: [{
    userId: mongoose.Schema.Types.ObjectId,
    name: {
      type: String,
      required: true,
    },
    email: String,
    role: {
      type: String,
      enum: ['president', 'secretary', 'pedagogue', 'teacher', 'daf', 'director', 'observer', 'student_delegate'],
      default: 'pedagogue',
    },
    present: {
      type: Boolean,
      default: false,
    },
    arrivedAt: Date,
    leftAt: Date,
  }],

  // Étudiants à examiner
  studentCases: [{
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    matricule: String,
    name: String,
    averageGrade: Number,
    attendanceRate: Number,
    previousDecisions: [String],
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'decided'],
      default: 'pending',
    },
    decision: {
      type: String,
      enum: ['pass', 'repeat', 'conditional_pass', 'honors', 'warning_academic', 'exclusion', 'pending'],
    },
    decisionDetails: String,
    conditions: [String],
    teacherComments: [{
      teacher: String,
      teacherId: String,
      comment: String,
      subject: String,
      createdAt: {
        type: Date,
        default: Date.now,
      },
    }],
    votingResult: {
      for: Number,
      against: Number,
      abstain: Number,
    },
    decidedAt: Date,
  }],

  // Critères de validation (définis lors de la planification)
  validationCriteria: [{
    label: { type: String, required: true },
    value: String,
  }],

  // Procès-verbal
  minutes: {
    summary: String,
    generalObservations: String,
    recommendations: [String],
    yearReview: [{
      memberName: String,
      role: String,
      comment: String,
    }],
    miscTopics: [{
      subject: String,
      decision: String,
    }],
    promotionStats: {
      totalStudents: Number,
      passed: Number,
      repeated: Number,
      conditionalPass: Number,
      honors: Number,
      warnings: Number,
    },
    recordedBy: String,
    recordedById: mongoose.Schema.Types.ObjectId,
    recordedAt: Date,
  },

  // Statut de la session
  status: {
    type: String,
    enum: ['scheduled', 'in_progress', 'completed', 'cancelled'],
    default: 'scheduled',
  },
  startedAt: Date,
  completedAt: Date,
  cancelledAt: Date,
  cancellationReason: String,

  // Métadonnées
  createdBy: String,
  createdById: mongoose.Schema.Types.ObjectId,
}, {
  timestamps: true,
});

// Indexes
classCouncilSchema.index({ scheduledDate: 1, status: 1 });
classCouncilSchema.index({ promotionId: 1, academicYear: 1 });
classCouncilSchema.index({ 'studentCases.studentId': 1 });

classCouncilSchema.index({ status: 1 });

// Générer le code de session avant sauvegarde
classCouncilSchema.pre('save', function(next) {
  if (!this.sessionCode) {
    const year = this.academicYear?.split('-')[0] || new Date().getFullYear();
    const program = this.program || 'PRO';
    const semester = this.semester || 1;
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    this.sessionCode = `CC-${year}-${program}-S${semester}-${random}`;
  }
  next();
});

const ClassCouncil = mongoose.model('ClassCouncil', classCouncilSchema);

export default ClassCouncil;
