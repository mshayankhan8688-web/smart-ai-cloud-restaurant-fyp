import { Router } from 'express';
import { Table } from '../models/Table.js';
import { devStore, isDevStoreMode } from '../store/devStore.js';
import { serializeDocs } from '../utils/serialize.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    if (isDevStoreMode()) {
      res.json(devStore.tables.sort((a, b) => a.number - b.number));
      return;
    }
    const tables = await Table.find().sort({ number: 1 });
    res.json(serializeDocs(tables));
  } catch (err) {
    next(err);
  }
});

export default router;
