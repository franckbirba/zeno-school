import mongoose from 'mongoose';

const messageTemplateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['email', 'whatsapp', 'sms'],
    required: true,
    default: 'email',
  },
  // Legacy field for backward compatibility (no enum to allow flexibility)
  category: {
    type: String,
  },
  // New field - array of categories (tags)
  categories: {
    type: [String],
    default: [],
  },
  subject: {
    type: String,
    required: function() {
      return this.type === 'email';
    },
  },
  body: {
    type: String,
    required: true,
  },
  variables: {
    type: [String],
    default: [],
  },
  active: {
    type: Boolean,
    default: true,
  },
  isDefault: {
    type: Boolean,
    default: false,
  },
  // WhatsApp Meta approval status (for type === 'whatsapp')
  metaStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected', null],
    default: null,
  },
  metaTemplateId: {
    type: String,
    default: null,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

// Index pour recherche rapide
messageTemplateSchema.index({ type: 1, category: 1, active: 1 });
messageTemplateSchema.index({ categories: 1 });

const MessageTemplate = mongoose.model('MessageTemplate', messageTemplateSchema);

export default MessageTemplate;
