import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  studentId: {
    type: String,
    required: true,
    index: true,
  },
  promotionId: {
    type: String,
    required: true,
    index: true,
  },
  date: {
    type: Date,
    required: true,
    index: true,
  },
  status: {
    type: String,
    enum: ['present', 'absent', 'late', 'excused'],
    required: true,
  },
  sessionType: {
    type: String,
    enum: ['course', 'project', 'exam', 'event', 'other'],
    default: 'course',
  },
  moduleId: String,
  notes: String,
  perdiemAmount: {
    type: Number,
    default: 0,
  },
  perdiemPaid: {
    type: Boolean,
    default: false,
  },
  recordedBy: String,
  recordedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

// Compound index pour éviter les doublons
attendanceSchema.index({ studentId: 1, date: 1 }, { unique: true });

const Attendance = mongoose.model('Attendance', attendanceSchema);

export default Attendance;
