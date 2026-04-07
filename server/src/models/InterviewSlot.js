import mongoose from 'mongoose';

const interviewSlotSchema = new mongoose.Schema({
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'InterviewSession',
  },
  title: {
    type: String,
    required: true, // Ex: "Entretien cohorte SN 5"
  },
  date: {
    type: Date,
    required: true,
  },
  startTime: {
    type: String, // Format: "09:00"
    required: true,
  },
  endTime: {
    type: String, // Format: "09:30"
    required: true,
  },
  location: {
    type: String,
    required: true, // Salle sélectionnée
  },
  type: {
    type: String,
    enum: ['motivation', 'technical', 'project_defense', 'other'],
    default: 'motivation',
  },
  status: {
    type: String,
    enum: ['available', 'booked', 'completed', 'cancelled'],
    default: 'available',
  },
  // Intervenants (pédagogues qui s'inscrivent au créneau)
  interviewers: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    email: String,
    name: String,
  }],
  // Candidat ou étudiant qui réserve le créneau
  candidateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Candidate',
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
  },
  candidateEmail: String,
  candidateName: String,
  notes: String,
  // Notes structurées d'entretien avec barème
  interviewNotes: {
    motivation: {
      comments: String,
      score: Number, // /7
    },
    presentation: {
      comments: String,
      score: Number, // /3
    },
    softSkills: {
      comments: String,
      score: Number, // /10
    },
    decision: {
      type: String,
      enum: ['accepted', 'rejected', 'pending', ''],
      default: '',
    },
    comments: String, // Commentaires généraux
  },
  meetingLink: String, // Lien visio si à distance
  maxCapacity: {
    type: Number,
    default: 1, // 1 pour entretien individuel, >1 pour groupe
  },
  bookedCount: {
    type: Number,
    default: 0,
  },
  year: {
    type: Number,
    default: () => new Date().getFullYear(),
  },
  program: String, // Pour filtrer par programme si besoin
}, {
  timestamps: true,
});

// Index pour recherche rapide
interviewSlotSchema.index({ date: 1, status: 1 });
interviewSlotSchema.index({ candidateId: 1 });
interviewSlotSchema.index({ type: 1, status: 1 });

const InterviewSlot = mongoose.model('InterviewSlot', interviewSlotSchema);

export default InterviewSlot;
