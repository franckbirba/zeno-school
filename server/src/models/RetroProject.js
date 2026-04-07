import mongoose from 'mongoose';

const retroProjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: String,
  templateId: String,
  manager: String,
  startDate: Date,
  endDate: Date,
  status: {
    type: String,
    enum: ['en cours', 'terminé', 'suspendu'],
    default: 'en cours',
  },
  color: {
    type: String,
    default: '#6366f1',
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

retroProjectSchema.index({ createdBy: 1 });
retroProjectSchema.index({ status: 1 });

retroProjectSchema.set('toJSON', { virtuals: true });
retroProjectSchema.set('toObject', { virtuals: true });

const RetroProject = mongoose.model('RetroProject', retroProjectSchema);
export default RetroProject;
