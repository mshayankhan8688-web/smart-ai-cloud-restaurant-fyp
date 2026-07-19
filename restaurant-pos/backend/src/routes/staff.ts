import { Router } from 'express';
import { Staff } from '../models/Staff.js';
import { devStore, isDevStoreMode } from '../store/devStore.js';
import { serializeDocs } from '../utils/serialize.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { role, status, search } = req.query;

    if (isDevStoreMode()) {
      let staff = devStore.staff.map(({ pin: _pin, ...rest }) => rest);
      if (role) staff = staff.filter((s) => s.role === role);
      if (status) staff = staff.filter((s) => s.status === status);
      if (search) {
        const q = String(search).toLowerCase();
        staff = staff.filter((s) => s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q));
      }
      res.json(staff);
      return;
    }

    const filter: Record<string, unknown> = {};
    if (role) filter.role = role;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    const staff = await Staff.find(filter).select('-pin').sort({ name: 1 });
    res.json(serializeDocs(staff));
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const id = req.body.id ?? `stf-${String(Date.now()).slice(-3)}`;
    const member = {
      ...req.body,
      id,
      avatar: req.body.avatar ?? '',
      status: req.body.status ?? 'active',
      pin: req.body.pin ?? '0000',
    };

    if (isDevStoreMode()) {
      devStore.staff.push(member);
      const { pin: _pin, ...safe } = member;
      res.status(201).json(safe);
      return;
    }
    const bcrypt = await import('bcryptjs');
    member.pin = await bcrypt.default.hash(member.pin, 10);
    const created = await Staff.create(member);
    const obj = created.toObject();
    delete (obj as Record<string, unknown>).pin;
    res.status(201).json(obj);
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    if (isDevStoreMode()) {
      const idx = devStore.staff.findIndex((s) => s.id === req.params.id);
      if (idx === -1) { res.status(404).json({ error: 'Staff not found' }); return; }
      devStore.staff[idx] = { ...devStore.staff[idx], ...req.body };
      const { pin: _pin, ...safe } = devStore.staff[idx];
      res.json(safe);
      return;
    }
    const updates = { ...req.body };
    if (updates.pin) {
      const bcrypt = await import('bcryptjs');
      updates.pin = await bcrypt.default.hash(updates.pin, 10);
    }
    const staff = await Staff.findOneAndUpdate({ id: req.params.id }, updates, { new: true }).select('-pin');
    if (!staff) { res.status(404).json({ error: 'Staff not found' }); return; }
    res.json(serializeDocs([staff])[0]);
  } catch (err) {
    next(err);
  }
});

export default router;
