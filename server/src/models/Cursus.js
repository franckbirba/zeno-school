import mongoose from 'mongoose';

// Competency definition (master framework for a cursus)
const competencySchema = new mongoose.Schema({
  code: { type: String, required: true },              // e.g., "ALG", "SYS", "C1"
  name: { type: String, required: true },              // e.g., "Algorithmique"
  description: String,
  category: String,                                    // "technique", "transversal", "soft-skills"
  validationThreshold: { type: Number, default: 10, min: 0, max: 20 },
}, { _id: true });

const cursusSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  // Duration in months (for consistency and calculations)
  durationMonths: {
    type: Number,
    required: true,
    min: 1,
  },
  // Legacy string field - kept for backward compatibility during migration
  duration: {
    type: String,
  },
  level: {
    type: String,
    required: true,
    enum: ['Foundation', 'Undergraduate', 'Graduate', 'Postgraduate']
  },
  color: {
    type: String,
    default: 'bg-blue-500'
  },
  icon: {
    type: String,
    default: 'Code'
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'archived'],
    default: 'active'
  },
  // Admission technical quiz for this cursus
  admissionQuizId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
  },
  // Required diploma for admission (null = no diploma required, just ID card)
  requiredDiploma: {
    type: String,
    enum: [null, 'bac', 'bachelor', 'master'],
    default: null,
  },
  // Specialties / tags (e.g., "DATA/IA", "Cloud", "FullStack", "Cybersécurité")
  specialties: [{
    type: String,
    trim: true,
  }],

  // Epitech curriculum structure
  structure: {
    type: mongoose.Schema.Types.Mixed, // Stores { bachelor: { year1: [...modules], year2: [...] }, master: { ... } }
  },
  importedFrom: {
    type: String, // e.g., 'ics', 'json', 'manual'
  },
  importedAt: Date,

  // Competency framework — master list of competencies for this cursus
  competencies: [competencySchema],

  // Enrollment pipeline configuration (JSON)
  // Defines per-cursus enrollment steps, requirements, payment, and auth rules
  // null = use default config from server/src/config/defaultEnrollmentConfig.js
  enrollmentConfig: {
    type: mongoose.Schema.Types.Mixed,
    default: null,
  },
}, {
  timestamps: true
});

// Index for faster queries
cursusSchema.index({ name: 1 });
cursusSchema.index({ status: 1 });

const Cursus = mongoose.model('Cursus', cursusSchema);

export default Cursus;
