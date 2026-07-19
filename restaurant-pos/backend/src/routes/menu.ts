import { Router } from 'express';
import { MenuCategory, MenuItem } from '../models/index.js';
import { devStore, isDevStoreMode } from '../store/devStore.js';
import { serializeDocs } from '../utils/serialize.js';

const router = Router();

router.get('/categories', async (_req, res, next) => {
  try {
    if (isDevStoreMode()) {
      res.json(devStore.menuCategories);
      return;
    }
    const categories = await MenuCategory.find().sort({ name: 1 });
    res.json(serializeDocs(categories));
  } catch (err) {
    next(err);
  }
});

router.get('/items', async (req, res, next) => {
  try {
    const { category, available, search } = req.query;

    if (isDevStoreMode()) {
      let items = [...devStore.menuItems];
      if (category && category !== 'all') items = items.filter((i) => i.category === category);
      if (available === 'true') items = items.filter((i) => i.available);
      if (search) {
        const q = String(search).toLowerCase();
        items = items.filter((i) => i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q));
      }
      res.json(items);
      return;
    }

    const filter: Record<string, unknown> = {};
    if (category && category !== 'all') filter.category = category;
    if (available === 'true') filter.available = true;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    const items = await MenuItem.find(filter).sort({ name: 1 });
    res.json(serializeDocs(items));
  } catch (err) {
    next(err);
  }
});

router.post('/items', async (req, res, next) => {
  try {
    const id = req.body.id ?? `mi-${Date.now()}`;
    const item = { ...req.body, id, available: req.body.available ?? true, image: req.body.image ?? '' };

    if (isDevStoreMode()) {
      devStore.menuItems.push(item);
      res.status(201).json(item);
      return;
    }
    const created = await MenuItem.create(item);
    res.status(201).json(serializeDocs([created])[0]);
  } catch (err) {
    next(err);
  }
});

router.patch('/items/:id', async (req, res, next) => {
  try {
    if (isDevStoreMode()) {
      const idx = devStore.menuItems.findIndex((i) => i.id === req.params.id);
      if (idx === -1) { res.status(404).json({ error: 'Menu item not found' }); return; }
      devStore.menuItems[idx] = { ...devStore.menuItems[idx], ...req.body };
      res.json(devStore.menuItems[idx]);
      return;
    }
    const item = await MenuItem.findOneAndUpdate({ id: req.params.id }, req.body, { new: true });
    if (!item) { res.status(404).json({ error: 'Menu item not found' }); return; }
    res.json(serializeDocs([item])[0]);
  } catch (err) {
    next(err);
  }
});

router.delete('/items/:id', async (req, res, next) => {
  try {
    if (isDevStoreMode()) {
      const idx = devStore.menuItems.findIndex((i) => i.id === req.params.id);
      if (idx === -1) { res.status(404).json({ error: 'Menu item not found' }); return; }
      devStore.menuItems.splice(idx, 1);
      res.json({ message: 'Deleted' });
      return;
    }
    const item = await MenuItem.findOneAndDelete({ id: req.params.id });
    if (!item) { res.status(404).json({ error: 'Menu item not found' }); return; }
    res.json({ message: 'Deleted' });
  } catch (err) {
    next(err);
  }
});

router.patch('/items/:id/availability', async (req, res, next) => {
  try {
    const { available } = req.body as { available?: boolean };
    if (isDevStoreMode()) {
      const item = devStore.menuItems.find((i) => i.id === req.params.id);
      if (!item) { res.status(404).json({ error: 'Menu item not found' }); return; }
      item.available = available ?? item.available;
      res.json(item);
      return;
    }
    const item = await MenuItem.findOneAndUpdate({ id: req.params.id }, { available }, { new: true });
    if (!item) { res.status(404).json({ error: 'Menu item not found' }); return; }
    res.json(serializeDocs([item])[0]);
  } catch (err) {
    next(err);
  }
});

export default router;
