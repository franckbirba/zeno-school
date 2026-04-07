import mongoose from 'mongoose';

const binomeSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
    index: true,
  },
  studentEmail: {
    type: String,
    required: true,
  },
  partnerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    index: true,
  },
  partnerEmail: {
    type: String,
    required: true,
  },
  partnerName: String,
  activityName: {
    type: String,
    required: true,
  },
  activityId: String,
  moduleCode: String,
  moduleName: String,
  weight: {
    type: Number,
    default: 1,
  },
  scolaryear: {
    type: Number,
    default: 2025,
  },
}, {
  timestamps: true,
});

binomeSchema.index({ studentId: 1, partnerEmail: 1 });
binomeSchema.index({ studentEmail: 1 });

const Binome = mongoose.model('Binome', binomeSchema);

export default Binome;
