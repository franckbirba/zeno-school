import mongoose from 'mongoose';

const bookingInvitationSchema = new mongoose.Schema({
  // Unique booking token for public URL
  token: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },

  // What slots are offered
  slotIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MeetingSlot',
  }],

  // Who is invited
  contact: {
    contactType: {
      type: String,
      enum: ['candidate', 'student', 'parent', 'partner', 'staff', 'other'],
    },
    contactId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    name: String,
    email: {
      type: String,
      required: true,
    },
    phone: String,
  },

  // Invitation metadata
  message: String,
  meetingType: String,

  // Status
  status: {
    type: String,
    enum: ['pending', 'opened', 'booked', 'expired', 'cancelled'],
    default: 'pending',
  },
  bookedSlotId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MeetingSlot',
  },

  // Timestamps
  sentAt: {
    type: Date,
    default: Date.now,
  },
  openedAt: Date,
  bookedAt: Date,
  expiresAt: Date,

  // Who created the invitation
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
  },
}, {
  timestamps: true,
});

// Indexes
bookingInvitationSchema.index({ 'contact.email': 1 });
bookingInvitationSchema.index({ status: 1 });
bookingInvitationSchema.index({ expiresAt: 1 });

const BookingInvitation = mongoose.model('BookingInvitation', bookingInvitationSchema);

export default BookingInvitation;
