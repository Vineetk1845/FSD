const express = require('express');
const Todo = require('../models/Todo');
const router = express.Router();

// Counts power the existing TaskFlow statistics chips.
router.get('/', async (req, res, next) => {
  try {
    const [total, completed, highPriority] = await Promise.all([
      Todo.countDocuments(), Todo.countDocuments({ isCompleted: true }),
      Todo.countDocuments({ priority: 'high', isCompleted: false })
    ]);
    res.json({ success: true, total, completed, active: total - completed, highPriority });
  } catch (error) { next(error); }
});

module.exports = router;
