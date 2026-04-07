import mongoose from 'mongoose';

const meetingSlotSchema = new mongoose.Schema({
  // Session grouping
  sessionTitle: {
    type: String, // "Entretiens Mars 2026", "Reunion parents Tek1"
  },

  // Meeting type
  meetingType: {
    type: String,
    enum: ['interview', 'parent-teacher', 'partner', 'orientation', 'staff', 'general'],
    required: true,
    default: 'interview',
  },

  // Slot timing
  date: {
    type: Date,
    required: true,
  },
  startTime: {
    type: String, // "09:00"
  },
  endTime: {
    type: String, // "09:30"
  },
  duration: {
    type: Number, // minutes
  },

  // Location
  location: String,
  meetingLink: String, // video meeting URL

  // Status lifecycle
  status: {
    type: String,
    enum: ['available', 'invited', 'booked', 'confirmed', 'completed', 'cancelled', 'no-show'],
    default: 'available',
  },

  // Flexible participant (polymorphic)
  participant: {
    contactType: {
      type: String,
      enum: ['candidate', 'student', 'parent', 'partner', 'staff', 'other'],
    },
    contactId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    name: String,
    email: String,
    phone: String,
  },

  // Staff/host
  host: {
    userId: { type: mongoose.Schema.Types.ObjectId },
    name: String,
    email: String,
  },

  // Additional hosts/interviewers
  additionalHosts: [{
    userId: { type: mongoose.Schema.Types.ObjectId },
    name: String,
    email: String,
  }],

  // Booking
  bookingToken: String, // UUID for public booking links
  bookedAt: Date,

  // Interview-specific (backward compat)
  interviewType: {
    type: String,
    enum: ['motivation', 'technical', 'project_defense'],
  },
  interviewNotes: {
    motivation: { score: Number, comments: String },
    presentation: { score: Number, comments: String },
    softSkills: { score: Number, comments: String },
    decision: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
    },
    comments: String,
  },

  // General notes
  notes: String,
  cancellationReason: String,

  // Reminder tracking
  reminderSent: {
    type: Boolean,
    default: false,
  },

  // Metadata
  createdBy: { type: mongoose.Schema.Types.ObjectId },

  // Soft delete
  deletedAt: Date,
}, {
  timestamps: true,
});

// Indexes for fast lookups
meetingSlotSchema.index({ date: 1 });
meetingSlotSchema.index({ status: 1 });
meetingSlotSchema.index({ meetingType: 1 });
meetingSlotSchema.index({ bookingToken: 1 });
meetingSlotSchema.index({ 'participant.contactType': 1 });
meetingSlotSchema.index({ 'participant.email': 1 });

// Compound indexes for common queries
meetingSlotSchema.index({ date: 1, status: 1, meetingType: 1 });
meetingSlotSchema.index({ meetingType: 1, status: 1 });

const MeetingSlot = mongoose.model('MeetingSlot', meetingSlotSchema);

export default MeetingSlot;
