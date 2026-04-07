import mongoose from 'mongoose';

const interviewSessionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true, // Ex: "Entretien cohorte SN 5"
  },
  type: {
    type: String,
    enum: ['motivation', 'technical', 'project_defense', 'other'],
    default: 'motivation',
  },
  defaultDuration: {
    type: Number,
    default: 30, // minutes
  },
  defaultLocation: {
    type: String,
    required: true,
  },
  defaultTimeRange: {
    startTime: String, // Ex: "09:00"
    endTime: String,   // Ex: "17:00"
  },
  program: String,
  year: {
    type: Number,
    default: () => new Date().getFullYear(),
  },
  // Statistiques
  totalSlotsCreated: {
    type: Number,
    default: 0,
  },
  totalSlotsBooked: {
    type: Number,
    default: 0,
  },
  // Métadonnées
  createdBy: String,
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Index pour recherche rapide
interviewSessionSchema.index({ title: 1, year: 1 });
interviewSessionSchema.index({ type: 1, isActive: 1 });

const InterviewSession = mongoose.model('InterviewSession', interviewSessionSchema);

export default InterviewSession;
