const mongoose = require('mongoose');

const todoSchema = new mongoose.Schema({
  task: { type: String, required: [true, 'Task title is required.'], trim: true, minlength: 1, maxlength: 120 },
  description: { type: String, default: '', trim: true, maxlength: 500 },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  category: { type: String, default: 'General', trim: true, maxlength: 80 },
  isCompleted: { type: Boolean, default: false },
  dueDate: { type: Date, default: null }
}, { timestamps: { createdAt: true, updatedAt: true }, collection: 'todos' });

module.exports = mongoose.models.Todo || mongoose.model('Todo', todoSchema);
