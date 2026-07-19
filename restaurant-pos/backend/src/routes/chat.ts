import { Router } from 'express';
import { processChatMessage, type ChatMessage } from '../services/chatAgent.js';

const router = Router();

router.post('/', async (req, res, next) => {
  try {
    const { message, history } = req.body as {
      message?: string;
      history?: ChatMessage[];
    };

    if (!message?.trim()) {
      res.status(400).json({ error: 'Message is required' });
      return;
    }

    const result = await processChatMessage(
      message.trim(),
      Array.isArray(history) ? history : [],
      req.user?.role
    );

    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
