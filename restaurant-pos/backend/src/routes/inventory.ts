import { Router } from 'express';
import { InventoryItem } from '../models/InventoryItem.js';
import { devStore, isDevStoreMode } from '../store/devStore.js';
import { serializeDocs } from '../utils/serialize.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    if (isDevStoreMode()) {
      let items = [...devStore.inventory];
      const { category, search } = req.query;
      if (category) items = items.filter((i) => i.category === category);
      if (search) {
        const q = String(search).toLowerCase();
        items = items.filter((i) => i.name.toLowerCase().includes(q) || i.supplier.toLowerCase().includes(q));
      }
      res.json(items);
      return;
    }

    const { category, search } = req.query;
    const filter: Record<string, unknown> = {};
    if (category) filter.category = category;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { supplier: { $regex: search, $options: 'i' } },
      ];
    }
    const items = await InventoryItem.find(filter).sort({ name: 1 });
    res.json(serializeDocs(items));
  } catch (err) {
    next(err);
  }
});

router.get('/low-stock', async (_req, res, next) => {
  try {
    if (isDevStoreMode()) {
      res.json(devStore.inventory.filter((i) => i.quantity <= i.minQuantity));
      return;
    }
    const items = await InventoryItem.find({ $expr: { $lte: ['$quantity', '$minQuantity'] } });
    res.json(serializeDocs(items));
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    if (isDevStoreMode()) {
      const item = devStore.inventory.find((i) => i.id === req.params.id);
      if (!item) { res.status(404).json({ error: 'Inventory item not found' }); return; }
      Object.assign(item, req.body);
      if (req.body.restockAmount) {
        item.quantity += Number(req.body.restockAmount);
        item.lastRestocked = new Date().toISOString().split('T')[0];
      }
      res.json(item);
      return;
    }
    const updates = { ...req.body };
    delete updates.restockAmount;
    if (req.body.restockAmount) {
      const existing = await InventoryItem.findOne({ id: req.params.id });
      if (!existing) { res.status(404).json({ error: 'Inventory item not found' }); return; }
      updates.quantity = existing.quantity + Number(req.body.restockAmount);
      updates.lastRestocked = new Date().toISOString().split('T')[0];
    }
    const item = await InventoryItem.findOneAndUpdate({ id: req.params.id }, updates, { new: true });
    if (!item) { res.status(404).json({ error: 'Inventory item not found' }); return; }
    res.json(serializeDocs([item])[0]);
  } catch (err) {
    next(err);
  }
});

export default router;
