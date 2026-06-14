import express from 'express';
import { db } from '../config/db.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Get messages of a channel
router.get('/:channelId', auth, (req, res) => {
  const messages = db.messages
    .filter(m => m.channelId === req.params.channelId)
    .slice(-50); // last 50 messages
  res.json(messages);
});

// Send message (REST fallback)
router.post('/', auth, (req, res) => {
  const { channelId, text } = req.body;

  const message = {
    id: Date.now().toString(),
    channelId,
    text,
    senderId: req.user.id,
    senderName: req.user.name,
    createdAt: new Date(),
  };

  db.messages.push(message);
  res.status(201).json(message);
});

export default router;