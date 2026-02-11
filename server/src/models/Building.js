import mongoose from 'mongoose';

const floorSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
  },
  number: {
    type: Number,
    default: 0,
  },
  name: {
    type: String,
    required: true,
  },
}, { _id: false });

const buildingSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  code: {
    type: String,
    required: true,
    unique: true,
  },
  address: {
    type: String,
    default: '',
  },
  description: {
    type: String,
    default: '',
  },
  active: {
    type: Boolean,
    default: true,
  },
  floors: {
    type: [floorSchema],
    default: [],
  },
  // Contact info
  contactPerson: String,
  contactPhone: String,
  contactEmail: String,
  // Metadata
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

// Index for searches
buildingSchema.index({ code: 1 }, { unique: true });
buildingSchema.index({ active: 1 });
buildingSchema.index({ name: 'text' });

const Building = mongoose.model('Building', buildingSchema);

export default Building;
