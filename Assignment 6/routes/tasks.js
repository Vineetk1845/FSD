const express = require('express');
const mongoose = require('mongoose');
const Todo = require('../models/Todo');

const router = express.Router();
const allowedFields = ['task', 'description', 'priority', 'category', 'isCompleted', 'dueDate'];

function validateBody(body, { partial = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    const error = new Error('Request body must be a JSON object.'); error.status = 400; throw error;
  }
  const unknown = Object.keys(body).filter((key) => !allowedFields.includes(key));
  if (unknown.length) { const error = new Error(`Unknown field: ${unknown[0]}.`); error.status = 400; throw error; }
  if (!partial && (typeof body.task !== 'string' || !body.task.trim())) {
    const error = new Error('Task title is required.'); error.status = 400; throw error;
  }
  for (const key of ['task', 'description', 'priority', 'category']) {
    if (body[key] !== undefined && typeof body[key] !== 'string') {
      const error = new Error(`${key} must be a string.`); error.status = 400; throw error;
    }
  }
  if (body.task !== undefined && (!body.task.trim() || body.task.trim().length > 120)) {
    const error = new Error('Task title must contain 1 to 120 characters.'); error.status = 400; throw error;
  }
  if (body.description !== undefined && body.description.length > 500) {
    const error = new Error('Description must be at most 500 characters.'); error.status = 400; throw error;
  }
  if (body.category !== undefined && body.category.length > 80) {
    const error = new Error('Category must be at most 80 characters.'); error.status = 400; throw error;
  }
  if (body.priority !== undefined && !['low', 'medium', 'high'].includes(body.priority)) {
    const error = new Error('Priority must be low, medium or high.'); error.status = 400; throw error;
  }
  if (body.isCompleted !== undefined && typeof body.isCompleted !== 'boolean') {
    const error = new Error('isCompleted must be a Boolean.'); error.status = 400; throw error;
  }
  if (body.dueDate !== undefined && body.dueDate !== null && body.dueDate !== '') {
    const date = new Date(body.dueDate);
    if (Number.isNaN(date.getTime())) { const error = new Error('dueDate must be a valid date.'); error.status = 400; throw error; }
  }
  return Object.fromEntries(Object.entries(body).map(([key, value]) => [
    key, key === 'task' || key === 'description' || key === 'category' ? value.trim() :
      key === 'dueDate' && (value === '' || value === null) ? null : value
  ]));
}

function assertId(id) {
  if (!mongoose.isValidObjectId(id)) { const error = new Error('Invalid task ID.'); error.status = 400; throw error; }
}

// Return all tasks while preserving the filters and sort options used by the UI.
router.get('/', async (req, res, next) => {
  try {
    const { filter, priority, category, sort } = req.query;
    const query = {};
    if (filter === 'active') query.isCompleted = false;
    if (filter === 'completed') query.isCompleted = true;
    if (priority && priority !== 'all') query.priority = priority;
    if (category && category !== 'all') query.category = category;
    const sortOptions = { createdAt: { createdAt: -1 }, priority: { priority: 1 }, dueDate: { dueDate: 1 }, name: { task: 1 } };
    const tasks = await Todo.find(query).sort(sortOptions[sort] || sortOptions.createdAt);
    res.json({ success: true, tasks });
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const task = await Todo.create(validateBody(req.body));
    res.status(201).json({ success: true, task });
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    assertId(req.params.id);
    const task = await Todo.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
    res.json({ success: true, task });
  } catch (error) { next(error); }
});

router.put('/:id', async (req, res, next) => {
  try {
    assertId(req.params.id);
    const values = validateBody(req.body);
    const task = await Todo.findByIdAndUpdate(req.params.id, values, { new: true, runValidators: true, overwrite: true, setDefaultsOnInsert: true });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
    res.json({ success: true, task });
  } catch (error) { next(error); }
});

router.patch('/:id', async (req, res, next) => {
  try {
    assertId(req.params.id);
    const values = validateBody(req.body, { partial: true });
    if (!Object.keys(values).length) return res.status(400).json({ success: false, message: 'At least one task field is required.' });
    const task = await Todo.findByIdAndUpdate(req.params.id, { $set: values }, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
    res.json({ success: true, task });
  } catch (error) { next(error); }
});

// Preserve the bulk-delete action used by the existing TaskFlow interface.
router.delete('/completed/all', async (req, res, next) => {
  try {
    const result = await Todo.deleteMany({ isCompleted: true });
    res.json({ success: true, deleted: result.deletedCount });
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    assertId(req.params.id);
    const task = await Todo.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
    res.json({ success: true, message: 'Task deleted.' });
  } catch (error) { next(error); }
});

module.exports = router;
