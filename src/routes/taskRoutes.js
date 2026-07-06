const express = require('express');
const { getTasks, getTaskById, createTask, updateTask, patchTask, deleteTask } = require('../controllers/taskController');
const router = express.Router();
router.route('/').get(getTasks).post(createTask);
router.route('/:id').get(getTaskById).put(updateTask).patch(patchTask).delete(deleteTask);
module.exports = router;
