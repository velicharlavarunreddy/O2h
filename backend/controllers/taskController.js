const Task = require('../models/Task');

exports.getTasks = async (req, res) => {
  try {
    const userId = req.user.id;
    const { q, status, sortBy, order, page, limit } = req.query;

    const data = await Task.getTasks(userId, { q, status, sortBy, order, page, limit });
    res.status(200).json(data);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
};

exports.createTask = async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, description, status } = req.body;

    // Validation
    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'Title is required' });
    }

    if (!description || typeof description !== 'string' || description.trim().length < 20) {
      return res.status(400).json({ error: 'Description must be at least 20 characters long' });
    }

    const validStatuses = ['Pending', 'In Progress', 'Completed'];
    const taskStatus = validStatuses.includes(status) ? status : 'Pending';

    const newTask = await Task.create({
      title: title.trim(),
      description: description.trim(),
      status: taskStatus,
      userId
    });

    res.status(201).json(newTask);
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
};

exports.updateTaskStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['Pending', 'In Progress', 'Completed'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Valid status is required (Pending, In Progress, Completed)' });
    }

    const updated = await Task.updateStatus(id, userId, status);
    if (!updated) {
      return res.status(404).json({ error: 'Task not found or unauthorized' });
    }

    res.status(200).json({ message: 'Task status updated successfully', status });
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ error: 'Failed to update task status' });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const deleted = await Task.delete(id, userId);
    if (!deleted) {
      return res.status(404).json({ error: 'Task not found or unauthorized' });
    }

    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
};

exports.getStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const stats = await Task.getStats(userId);
    res.status(200).json(stats);
  } catch (error) {
    console.error('Error fetching task statistics:', error);
    res.status(500).json({ error: 'Failed to fetch task statistics' });
  }
};
