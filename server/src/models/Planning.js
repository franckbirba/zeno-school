import mongoose from 'mongoose';

const defenseSlotSchema = new mongoose.Schema({
  startTime: String,
  endTime: String,
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
  },
  studentName: String,
  juryIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  juryNames: [String],
  grade: Number,
  feedback: String,
  status: {
    type: String,
    enum: ['scheduled', 'in_progress', 'completed', 'cancelled', 'no_show'],
    default: 'scheduled',
  },
});

const planningEventSchema = new mongoose.Schema({
  // Basic info
  title: {
    type: String,
    required: true,
  },
  description: String,

  // Event type
  type: {
    type: String,
    enum: [
      'kickoff',
      'bootcamp',
      'course',
      'tp',
      'defense',
      'exam',
      'meeting',
      'period',
      'online',
      'recruitment',
      'masterclass',
      'intervention',
      'admission_campaign',
      'admission_interview',
      'other'
    ],
    default: 'course',
  },

  // Academic context
  moduleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Module',
  },
  moduleCode: String,
  moduleName: String,
  promotionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Promotion',
  },
  promotionName: String,

  // Date and time
  date: {
    type: Date,
    required: true,
    index: true,
  },
  startTime: {
    type: String,
    required: true,
  },
  endTime: {
    type: String,
    required: true,
  },
  duration: Number, // in hours

  // Delivery mode
  deliveryMode: {
    type: String,
    enum: ['onsite', 'online', 'hybrid'],
    default: 'onsite',
  },

  // Location
  roomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
  },
  roomName: String,
  roomBookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'RoomBooking',
  },
  onlineLink: String, // For online/hybrid sessions

  // Instructors/Pedagogues
  pedagogoIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  instructor: String, // Computed field for display

  // Capacity
  capacity: {
    type: Number,
    default: 0,
  },

  // Status
  status: {
    type: String,
    enum: ['draft', 'tentative', 'confirmed', 'cancelled', 'completed'],
    default: 'draft',
  },

  // Defense-specific fields
  defenseSlots: [defenseSlotSchema],
  autoGenerateSlots: {
    type: Boolean,
    default: false,
  },
  slotDuration: {
    type: Number,
    default: 30, // minutes per slot
  },

  // Recurrence
  isRecurring: {
    type: Boolean,
    default: false,
  },
  recurrencePattern: {
    type: String,
    enum: ['daily', 'weekly', 'biweekly', 'monthly'],
  },
  recurrenceEndDate: Date,
  parentEventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Planning',
  }, // For recurring event instances

  // Visibility
  isPublic: {
    type: Boolean,
    default: true,
  },
  visibleTo: [{
    type: String,
    enum: ['students', 'teachers', 'staff', 'parents', 'all'],
  }],

  // Source (for events created from other modules)
  source: {
    type: String,
    enum: ['manual', 'admission', 'module', 'import'],
    default: 'manual',
  },
  sourceId: String, // Reference to source object

  // Attendance tracking
  attendanceRequired: {
    type: Boolean,
    default: true,
  },
  attendees: [{
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
    },
    status: {
      type: String,
      enum: ['pending', 'present', 'absent', 'late', 'excused'],
      default: 'pending',
    },
    checkedInAt: Date,
  }],

  // Notes and attachments
  notes: String,
  attachments: [{
    name: String,
    url: String,
    type: String,
  }],

  // Audit
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  createdByName: String,
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

// Indexes for common queries
planningEventSchema.index({ date: 1, promotionId: 1 });
planningEventSchema.index({ moduleId: 1, date: 1 });
planningEventSchema.index({ roomId: 1, date: 1 });
planningEventSchema.index({ type: 1, date: 1 });
planningEventSchema.index({ status: 1 });

// Virtual for formatted date
planningEventSchema.virtual('formattedDate').get(function() {
  if (!this.date) return '';
  return this.date.toISOString().split('T')[0];
});

// Ensure virtuals are included in JSON
planningEventSchema.set('toJSON', { virtuals: true });
planningEventSchema.set('toObject', { virtuals: true });

const Planning = mongoose.model('Planning', planningEventSchema);

export default Planning;
