import mongoose from 'mongoose';

const meetingRequestSchema = new mongoose.Schema({
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Parent',
    required: true
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  requestedStaffId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reason: {
    type: String,
    enum: ['academic', 'behavioral', 'administrative', 'orientation'],
    required: true
  },
  message: String,
  proposedSlots: [Date], // 3 preferred dates
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'declined', 'cancelled', 'completed'],
    default: 'pending'
  },
  confirmedDate: Date,
  assignedStaffId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  location: String,
  staffNotes: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for faster queries
meetingRequestSchema.index({ parentId: 1 });
meetingRequestSchema.index({ studentId: 1 });
meetingRequestSchema.index({ status: 1 });
meetingRequestSchema.index({ createdAt: -1 });

const MeetingRequest = mongoose.model('MeetingRequest', meetingRequestSchema);
export default MeetingRequest;
