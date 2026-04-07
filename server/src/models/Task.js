import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,

  // Assignment
  assigneeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assigneeName: String,

  // Priority & status
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  status: { type: String, enum: ['todo', 'in_progress', 'done', 'cancelled'], default: 'todo' },

  // Dates
  dueDate: Date,
  completedAt: Date,

  // Related entity
  entityType: String, // 'candidate', 'student', etc.
  entityId: { type: mongoose.Schema.Types.ObjectId },

  // Source
  automationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Automation' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  // Tags
  tags: [String],
}, { timestamps: true });

taskSchema.index({ status: 1, assigneeId: 1 });
taskSchema.index({ dueDate: 1 });
taskSchema.index({ entityType: 1, entityId: 1 });

const Task = mongoose.model('Task', taskSchema);
export default Task;
