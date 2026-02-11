import mongoose from 'mongoose';

const promotionSchema = new mongoose.Schema({
  code: {
    type: String,
    unique: true,
    sparse: true,
    index: true,
  },
  name: {
    type: String,
    required: true,
  },
  year: {
    type: Number,
    required: true,
  },
  // Legacy text field from imports - kept for backward compatibility
  program: {
    type: String,
  },
  // Reference to the actual Cursus
  cursusId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Cursus',
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ['planned', 'active', 'completed', 'archived'],
    default: 'planned',
  },
  capacity: {
    type: Number,
    default: 30,
  },
  enrolled: {
    type: Number,
    default: 0,
  },
  coordinator: String,
  description: String,
  airtableTableId: String, // ID de la table Airtable pour l'import de candidats
}, {
  timestamps: true,
});

promotionSchema.index({ year: 1, program: 1 });
promotionSchema.index({ status: 1 });

const Promotion = mongoose.model('Promotion', promotionSchema);

export default Promotion;
