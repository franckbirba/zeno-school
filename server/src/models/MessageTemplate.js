import mongoose from 'mongoose';

const messageTemplateSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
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
  category: {
    type: String,
    enum: ['admission', 'document', 'payment', 'general', 'test', 'interview', 'event', 'contract'],
    default: 'general',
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

const MessageTemplate = mongoose.model('MessageTemplate', messageTemplateSchema);

export default MessageTemplate;
