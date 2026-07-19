import { Router } from 'express';
import { Notification } from '../models/Notification.js';
import { devStore, isDevStoreMode } from '../store/devStore.js';
import { serializeDocs } from '../utils/serialize.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    if (isDevStoreMode()) {
      const unread = req.query.unread === 'true';
      res.json(unread ? devStore.notifications.filter((n) => !n.read) : devStore.notifications);
      return;
    }
    const filter: Record<string, unknown> = {};
    if (req.query.unread === 'true') filter.read = false;
    const notifications = await Notification.find(filter).sort({ createdAt: -1 });
    res.json(serializeDocs(notifications));
  } catch (err) {
    next(err);
  }
});

export default router;
