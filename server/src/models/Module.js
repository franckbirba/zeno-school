import mongoose from 'mongoose';

const moduleSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  description: String,
  credits: {
    type: Number,
    default: 5,
  },
  semester: Number,
  year: Number,
  type: {
    type: String,
    enum: ['core', 'elective', 'project', 'internship'],
    default: 'core',
  },
  hours: {
    lecture: { type: Number, default: 0 },
    practical: { type: Number, default: 0 },
    project: { type: Number, default: 0 },
  },
  prerequisites: [String],
  objectives: [String],
  syllabus: String,
  moodleQuizId: String,
  testType: {
    type: String,
    enum: ['diagnostic', 'technical', 'soft-skills', 'language', 'project'],
  },
  isAdmissionTest: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

moduleSchema.index({ code: 1 });
moduleSchema.index({ isAdmissionTest: 1 });

const Module = mongoose.model('Module', moduleSchema);

export default Module;
