import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: String,
  type: {
    type: String,
    enum: ['workshop', 'seminar', 'conference', 'hackathon', 'meetup', 'social', 'career_fair', 'other'],
    required: true,
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  location: String,
  venue: String,
  capacity: Number,
  registered: {
    type: Number,
    default: 0,
  },
  attended: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'ongoing', 'completed', 'cancelled'],
    default: 'draft',
  },
  organizer: String,
  speakers: [
    {
      name: String,
      role: String,
      bio: String,
    },
  ],
  participants: [
    {
      studentId: String,
      registeredAt: { type: Date, default: Date.now },
      attended: { type: Boolean, default: false },
    },
  ],
  budget: {
    allocated: { type: Number, default: 0 },
    spent: { type: Number, default: 0 },
  },
  tags: [String],
  coverImage: String,
  isPublic: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

eventSchema.index({ startDate: 1 });
eventSchema.index({ status: 1 });
eventSchema.index({ type: 1 });

const Event = mongoose.model('Event', eventSchema);

export default Event;
