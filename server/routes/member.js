import express from 'express';
import { db } from '../config/db.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Get members of a workspace
router.get('/:workspaceId', auth, (req, res) => {
  const workspace = db.workspaces.find(w => w.id === req.params.workspaceId);
  if (!workspace) return res.status(404).json({ message: 'Workspace not found' });

  const members = workspace.members.map(memberId => {
    const user = db.users.find(u => u.id === memberId);
    return user ? { id: user.id, name: user.name, avatar: user.avatar, email: user.email } : null;
  }).filter(Boolean);

  res.json(members);
});

// Invite member by email
router.post('/:workspaceId/invite', auth, (req, res) => {
  const { email } = req.body;
  const workspace = db.workspaces.find(w => w.id === req.params.workspaceId);
  if (!workspace) return res.status(404).json({ message: 'Workspace not found' });

  if (workspace.ownerId !== req.user.id)
    return res.status(403).json({ message: 'Only owner can invite members' });

  const userToInvite = db.users.find(u => u.email === email);
  if (!userToInvite) return res.status(404).json({ message: 'User not found' });

  if (workspace.members.includes(userToInvite.id))
    return res.status(400).json({ message: 'User already a member' });

  workspace.members.push(userToInvite.id);
  res.json({ message: 'Member added!', user: { id: userToInvite.id, name: userToInvite.name } });
});

// Remove member
router.delete('/:workspaceId/remove/:memberId', auth, (req, res) => {
  const workspace = db.workspaces.find(w => w.id === req.params.workspaceId);
  if (!workspace) return res.status(404).json({ message: 'Workspace not found' });

  if (workspace.ownerId !== req.user.id)
    return res.status(403).json({ message: 'Only owner can remove members' });

  if (workspace.ownerId === req.params.memberId)
    return res.status(400).json({ message: 'Cannot remove owner' });

  workspace.members = workspace.members.filter(id => id !== req.params.memberId);
  res.json({ message: 'Member removed' });
});

export default router;