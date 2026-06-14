import express from 'express';
import { db } from '../config/db.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Get tasks by workspace
router.get('/:workspaceId', auth, (req, res) => {
  const tasks = db.tasks.filter(t => t.workspaceId === req.params.workspaceId);
  res.json(tasks);
});

// Create task
router.post('/', auth, (req, res) => {
  const { title, description, status, workspaceId } = req.body;

  const task = {
    id: Date.now().toString(),
    title,
    description: description || '',
    status: status || 'todo',
    workspaceId,
    createdBy: req.user.id,
    createdByName: req.user.name,
    createdAt: new Date(),
  };

  db.tasks.push(task);
  res.status(201).json(task);
});

// Update task status
router.patch('/:id', auth, (req, res) => {
  const task = db.tasks.find(t => t.id === req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });

  task.status = req.body.status || task.status;
  task.title = req.body.title || task.title;
  task.description = req.body.description || task.description;

  res.json(task);
});

// Delete task
router.delete('/:id', auth, (req, res) => {
  const index = db.tasks.findIndex(t => t.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Task not found' });

  db.tasks.splice(index, 1);
  res.json({ message: 'Task deleted' });
});

export default router;