import express from 'express';
import { db } from '../config/db.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Create workspace
router.post('/', auth, (req, res) => {
  const { name, description } = req.body;

  const workspace = {
    id: Date.now().toString(),
    name,
    description: description || '',
    ownerId: req.user.id,
    members: [req.user.id],
    channels: [],
    createdAt: new Date(),
  };

  db.workspaces.push(workspace);

  // Create default general channel
  const channel = {
    id: Date.now().toString() + '_ch',
    name: 'general',
    workspaceId: workspace.id,
    createdAt: new Date(),
  };

  db.channels.push(channel);
  workspace.channels.push(channel.id);

  res.status(201).json({ workspace, channel });
});

// Get my workspaces
router.get('/', auth, (req, res) => {
  const workspaces = db.workspaces.filter(w =>
    w.members.includes(req.user.id)
  );
  res.json(workspaces);
});

// Get single workspace
router.get('/:id', auth, (req, res) => {
  const workspace = db.workspaces.find(w => w.id === req.params.id);
  if (!workspace) return res.status(404).json({ message: 'Workspace not found' });

  const channels = db.channels.filter(c => c.workspaceId === workspace.id);
  res.json({ workspace, channels });
});

export default router;