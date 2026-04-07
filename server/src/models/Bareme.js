import mongoose from 'mongoose';

const baremeSchema = new mongoose.Schema({
  sauronId: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  modules: [String],
  activities: [{
    module: String,
    activity: String,
    type: { type: String },
    codeacti: String,
    isNote: Boolean,
    nbNotes: { type: Number, default: 0 },
  }],
  criteria: [{
    name: String,
    category: {
      type: String,
      enum: ['basic', 'intermediate', 'advanced', 'bonus',
             'defense', 'code_quality', 'robustness', 'functional'],
    },
    requiresValidation: { type: Boolean, default: false },
    requiresValue: { type: Boolean, default: true },
    maxValue: { type: Number, default: 1 },
    weight: { type: Number, default: 1 },
    skills: [String],
    block: String,
  }],
  campus: String,
  academicYear: Number,
}, { timestamps: true });

baremeSchema.index({ modules: 1 });
baremeSchema.index({ campus: 1, academicYear: 1 });

const Bareme = mongoose.model('Bareme', baremeSchema);
export default Bareme;
