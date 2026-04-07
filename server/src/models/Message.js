import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  // Thread this message belongs to
  threadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChatThread',
    required: true,
  },

  // Sender information
  sender: {
    type: {
      type: String,
      enum: ['candidate', 'student', 'parent', 'partner', 'staff', 'admin', 'system'],
      required: true,
    },
    id: {
      type: String,
      required: true,
    },
    name: String,
  },

  // Message content
  content: {
    type: String,
    required: true,
  },

  // Message type
  type: {
    type: String,
    enum: ['text', 'file', 'system'],
    default: 'text',
  },

  // File attachment (if type is 'file')
  attachment: {
    name: String,
    url: String,
    mimeType: String,
    size: Number,
  },

  // Read receipts
  readBy: [{
    userId: String,
    userType: String,
    readAt: {
      type: Date,
      default: Date.now,
    },
  }],

  // Metadata
  edited: {
    type: Boolean,
    default: false,
  },
  editedAt: Date,
}, {
  timestamps: true,
});

// Indexes
messageSchema.index({ threadId: 1, createdAt: -1 });
messageSchema.index({ 'sender.id': 1 });

export default mongoose.model('Message', messageSchema);
