import mongoose from 'mongoose';

const interventionSchema = new mongoose.Schema({
  moduleName: { type: String, required: true },
  type: {
    type: String,
    enum: ['cours', 'td', 'tp', 'projet', 'soutenance', 'autre'],
    default: 'cours',
  },
  date: { type: String, required: true },
  hours: { type: Number, required: true, min: 0 },
  status: {
    type: String,
    enum: ['planned', 'in_progress', 'completed', 'cancelled'],
    default: 'planned',
  },
  notes: String,
}, { _id: true });

const evaluationSchema = new mongoose.Schema({
  evaluatorName: String,
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: String,
  date: { type: String, default: () => new Date().toISOString().split('T')[0] },
}, { _id: true });

const documentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: String,
  url: String,
  uploadedAt: { type: String, default: () => new Date().toISOString().split('T')[0] },
}, { _id: true });

const teacherSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    trim: true,
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  phone: {
    type: String,
    default: '',
  },
  contractType: {
    type: String,
    enum: ['vacation', 'cdi', 'cdd', 'freelance'],
    default: 'vacation',
  },
  availability: {
    type: String,
    enum: ['available', 'busy', 'unavailable'],
    default: 'available',
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active',
  },
  hourlyRate: {
    type: Number,
    default: 0,
    min: 0,
  },
  specialties: [{
    type: String,
    trim: true,
  }],
  notes: String,

  // Sub-documents
  interventions: [interventionSchema],
  evaluations: [evaluationSchema],
  documents: [documentSchema],

  // Computed fields (updated on intervention/evaluation changes)
  totalHoursPlanned: { type: Number, default: 0 },
  totalHoursCompleted: { type: Number, default: 0 },
  averageRating: { type: Number, default: 0 },
}, {
  timestamps: true,
});

// Indexes
teacherSchema.index({ status: 1 });
teacherSchema.index({ contractType: 1 });
teacherSchema.index({ availability: 1 });
teacherSchema.index({ lastName: 1, firstName: 1 });

// Helper to recompute hours
teacherSchema.methods.recomputeHours = function () {
  const interventions = this.interventions || [];
  this.totalHoursPlanned = interventions.reduce((sum, i) => sum + (i.hours || 0), 0);
  this.totalHoursCompleted = interventions
    .filter(i => i.status === 'completed')
    .reduce((sum, i) => sum + (i.hours || 0), 0);
};

// Helper to recompute average rating
teacherSchema.methods.recomputeRating = function () {
  const evaluations = this.evaluations || [];
  if (evaluations.length === 0) {
    this.averageRating = 0;
  } else {
    this.averageRating = evaluations.reduce((sum, e) => sum + e.rating, 0) / evaluations.length;
  }
};

const Teacher = mongoose.model('Teacher', teacherSchema);

export default Teacher;
