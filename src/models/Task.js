const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    minlength: [3, 'Title must be at least 3 characters'],
    maxlength: [120, 'Title cannot exceed 120 characters'],
  },
  description: { type: String, trim: true, maxlength: [1000, 'Description cannot exceed 1000 characters'], default: '' },
  status: {
    type: String,
    enum: { values: ['pending', 'in-progress', 'completed'], message: '{VALUE} is not a valid status' },
    default: 'pending',
  },
  priority: {
    type: String,
    enum: { values: ['low', 'medium', 'high'], message: '{VALUE} is not a valid priority' },
    default: 'medium',
  },
  dueDate: { type: Date, default: null },
  tags: {
    type: [String],
    default: [],
    validate: { validator: arr => arr.length <= 10, message: 'A task can have at most 10 tags' },
  },
  completed: { type: Boolean, default: false },
}, { timestamps: true });

taskSchema.pre('validate', function (next) {
  if (this.status === 'completed') this.completed = true;
  if (this.completed === true && this.status !== 'completed') this.status = 'completed';
  next();
});

taskSchema.index({ status: 1 });
taskSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Task', taskSchema);
