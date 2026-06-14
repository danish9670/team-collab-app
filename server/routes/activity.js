import express from 'express';
import { db } from '../config/db.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Get activity for a workspace
router.get('/:workspaceId', auth, (req, res) => {
  const activities = db.activities
    .filter(a => a.workspaceId === req.params.workspaceId)
    .slice(-20) // last 20 activities
    .reverse();
  res.json(activities);
});

export default router;