import mongoose from 'mongoose';

const chatThreadSchema = new mongoose.Schema({
  // Participants in the conversation
  participants: [{
    type: {
      type: String,
      enum: ['candidate', 'student', 'parent', 'partner', 'staff', 'admin'],
      required: true,
    },
    id: {
      type: String,
      required: true,
    },
    name: String,
    email: String,
  }],

  // Subject/title of the conversation
  subject: {
    type: String,
    default: 'Nouvelle conversation',
  },

  // Category for filtering (updated for team routing)
  category: {
    type: String,
    enum: ['admission', 'pedagogy', 'career', 'campus', 'parent-central', 'support', 'billing', 'general', 'academic'],
    default: 'general',
  },

  // Reference to student (for routing and filtering)
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
  },
  promotionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Promotion',
  },
  cursusId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Cursus',
  },

  // Visibility configuration (which teams can see this thread)
  visibleToTeams: [{
    type: String,
    enum: ['admission', 'pedagogy', 'career', 'campus', 'finance']
  }],

  // Routing rules for thread visibility
  routingConfig: {
    type: {
      type: String,
      enum: ['all', 'assigned', 'manual'],
      default: 'all',
    },
    // Manual assignments (pedagogos assigned to specific threads)
    assignedMembers: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
  },

  // Status
  status: {
    type: String,
    enum: ['open', 'resolved', 'archived', 'closed'],
    default: 'open',
  },

  // Metadata
  metadata: {
    urgency: {
      type: String,
      enum: ['low', 'normal', 'high'],
      default: 'normal',
    },
    tags: [String],
  },

  // Last message info
  lastMessageAt: Date,
  lastMessagePreview: String,

  // Unread counts per user
  unreadCount: {
    type: Map,
    of: Number,
    default: {},
  },

  // Legacy fields (kept for backwards compatibility)
  tags: [String],
  assignedTo: String, // Staff member ID who handles this conversation
}, {
  timestamps: true,
});

// Indexes for performance
chatThreadSchema.index({ 'participants.id': 1 });
chatThreadSchema.index({ category: 1, status: 1 });
chatThreadSchema.index({ lastMessageAt: -1 });

export default mongoose.model('ChatThread', chatThreadSchema);
