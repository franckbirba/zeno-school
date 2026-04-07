import mongoose from 'mongoose';

const baremeResultSchema = new mongoose.Schema({
  studentId: { type: String, required: true, index: true },
  baremeId: { type: String, required: true, index: true },
  moduleCode: { type: String, required: true },
  activityCode: String,
  campus: String,
  academicYear: Number,

  scores: {
    type: Map,
    of: new mongoose.Schema({
      value: Number,
      validated: Boolean,
    }, { _id: false }),
  },

  evaluatedBy: String,
  evaluatedAt: Date,
  status: {
    type: String,
    enum: ['pending', 'validated'],
    default: 'pending',
  },
}, { timestamps: true });

baremeResultSchema.index({ studentId: 1, baremeId: 1 }, { unique: true });
baremeResultSchema.index({ moduleCode: 1, baremeId: 1 });

const BaremeResult = mongoose.model('BaremeResult', baremeResultSchema);
export default BaremeResult;
