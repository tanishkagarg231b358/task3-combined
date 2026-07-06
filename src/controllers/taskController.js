const mongoose = require('mongoose');
const Task = require('../models/Task');
const logger = require('../utils/logger');

const asyncHandler = fn => (req, res, next) => fn(req, res, next).catch(next);

const getTasks = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
  const skip = (page - 1) * limit;

  // Every filter includes owner — users only see their own tasks
  const filter = { owner: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.priority) filter.priority = req.query.priority;
  if (req.query.completed !== undefined) filter.completed = req.query.completed === 'true';
  if (req.query.search) {
    const regex = new RegExp(req.query.search, 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const sort = req.query.sort || '-createdAt';
  const [tasks, total] = await Promise.all([
    Task.find(filter).sort(sort).skip(skip).limit(limit),
    Task.countDocuments(filter),
  ]);

  res.status(200).json({ success: true, count: tasks.length, total, page, pages: Math.ceil(total / limit) || 1, data: tasks });
});

const getTaskById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ success: false, error: `Invalid task id: ${id}` });
  }
  const task = await Task.findOne({ _id: id, owner: req.user._id });
  if (!task) {
    // Same 404 whether id doesn't exist OR belongs to someone else — no existence leak
    return res.status(404).json({ success: false, error: `Task not found with id ${id}` });
  }
  res.status(200).json({ success: true, data: task });
});

const createTask = asyncHandler(async (req, res) => {
  const task = await Task.create({ ...req.body, owner: req.user._id });
  logger.info(`Task created: ${task._id} by user ${req.user._id}`);
  res.status(201).json({ success: true, data: task });
});

const updateTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ success: false, error: `Invalid task id: ${id}` });
  }
  // Strip owner from body — prevents reassigning a task to another user's account
  const { owner, ...updates } = req.body;
  const task = await Task.findOneAndUpdate(
    { _id: id, owner: req.user._id },
    updates,
    { new: true, runValidators: true, context: 'query' }
  );
  if (!task) return res.status(404).json({ success: false, error: `Task not found with id ${id}` });
  logger.info(`Task updated: ${task._id} by user ${req.user._id}`);
  res.status(200).json({ success: true, data: task });
});

const patchTask = updateTask;

const deleteTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ success: false, error: `Invalid task id: ${id}` });
  }
  const task = await Task.findOneAndDelete({ _id: id, owner: req.user._id });
  if (!task) return res.status(404).json({ success: false, error: `Task not found with id ${id}` });
  logger.info(`Task deleted: ${id} by user ${req.user._id}`);
  res.status(200).json({ success: true, data: {} });
});

module.exports = { getTasks, getTaskById, createTask, updateTask, patchTask, deleteTask };
