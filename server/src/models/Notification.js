import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['automation', 'system', 'mention', 'assignment', 'reminder', 'alert'],
    default: 'system',
  },
  title: { type: String, required: true },
  message: { type: String, required: true },

  // Target user (null = broadcast to all staff)
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  // Related entity
  entityType: String,
  entityId: { type: mongoose.Schema.Types.ObjectId },

  // Source
  automationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Automation' },

  read: { type: Boolean, default: false },
  readAt: Date,
}, {
  timestamps: true,
});

notificationSchema.index({ userId: 1, read: 1, createdAt: -1 });
notificationSchema.index({ createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
