import express from 'express';
import { db } from '../config/db.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Create channel in a workspace
router.post('/', auth, (req, res) => {
  const { name, workspaceId } = req.body;

  const workspace = db.workspaces.find(w => w.id === workspaceId);
  if (!workspace) return res.status(404).json({ message: 'Workspace not found' });

  if (!workspace.members.includes(req.user.id))
    return res.status(403).json({ message: 'Not a member' });

  const channel = {
    id: Date.now().toString(),
    name,
    workspaceId,
    createdAt: new Date(),
  };

  db.channels.push(channel);
  workspace.channels.push(channel.id);

  res.status(201).json(channel);
});

// Get channels of a workspace
router.get('/:workspaceId', auth, (req, res) => {
  const channels = db.channels.filter(c => c.workspaceId === req.params.workspaceId);
  res.json(channels);
});

export default router;