import mongoose from 'mongoose';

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
  duration: {
    type: String,
    required: true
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
  }
}, {
  timestamps: true
});

// Index for faster queries
cursusSchema.index({ name: 1 });
cursusSchema.index({ status: 1 });

const Cursus = mongoose.model('Cursus', cursusSchema);

export default Cursus;
