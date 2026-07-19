import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { Staff } from '../models/Staff.js';
import { devStore, isDevStoreMode, resetDevStoreStaff } from '../store/devStore.js';
import { staffMembers } from '../../../src/data/staff.js';
import { authMiddleware, signToken } from '../middleware/auth.js';

const router = Router();

const SIGNUP_ROLES = ['admin', 'manager', 'cashier'] as const;

router.post('/signup', async (req, res, next) => {
  try {
    const name = String(req.body?.name ?? '').trim();
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const phone = String(req.body?.phone ?? '').trim() || '000-000-0000';
    const pin = String(req.body?.pin ?? '').trim();
    const roleRaw = String(req.body?.role ?? 'cashier').trim().toLowerCase();
    const role = (SIGNUP_ROLES as readonly string[]).includes(roleRaw) ? roleRaw : 'cashier';

    if (!name || name.length < 2) {
      res.status(400).json({ error: 'Name must be at least 2 characters' });
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Valid email is required' });
      return;
    }
    if (!/^\d{4}$/.test(pin)) {
      res.status(400).json({ error: 'PIN must be exactly 4 digits' });
      return;
    }

    const id = `stf-${Date.now()}`;
    const today = new Date().toISOString().slice(0, 10);
    const member = {
      id,
      name,
      email,
      phone,
      role,
      avatar: '',
      status: 'active' as const,
      shift: 'flexible' as const,
      startDate: today,
      pin,
    };

    if (isDevStoreMode()) {
      const exists = devStore.staff.some((s) => s.email.toLowerCase() === email);
      if (exists) {
        res.status(409).json({ error: 'An account with this email already exists' });
        return;
      }
      devStore.staff.push(member);
      const user = { id: member.id, name: member.name, email: member.email, role: member.role, avatar: member.avatar };
      res.status(201).json({ user, token: signToken({ id: member.id, email: member.email, role: member.role }) });
      return;
    }

    const existing = await Staff.findOne({ email });
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists' });
      return;
    }

    const hashedPin = await bcrypt.hash(pin, 10);
    await Staff.create({ ...member, pin: hashedPin });
    const user = { id: member.id, name: member.name, email: member.email, role: member.role, avatar: member.avatar };
    res.status(201).json({ user, token: signToken({ id: member.id, email: member.email, role: member.role }) });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '').trim();
    if (!email || !password) {
      res.status(400).json({ error: 'Email and PIN are required' });
      return;
    }

    if (isDevStoreMode()) {
      let staff = devStore.staff.find(
        (s) => s.email.toLowerCase() === email && s.status === 'active'
      );

      const pinOk = staff && String(staff.pin) === password;

      if (!pinOk) {
        const seedStaff = staffMembers.find(
          (s) => s.email.toLowerCase() === email && s.status === 'active' && String(s.pin) === password
        );
        if (seedStaff) {
          const idx = devStore.staff.findIndex((s) => s.id === seedStaff.id);
          if (idx >= 0) {
            devStore.staff[idx] = { ...seedStaff };
          } else {
            devStore.staff.push({ ...seedStaff });
          }
          staff = devStore.staff.find((s) => s.id === seedStaff.id);
        }
      }

      if (!staff || String(staff.pin) !== password) {
        res.status(401).json({ error: 'Invalid email or PIN' });
        return;
      }
      const user = { id: staff.id, name: staff.name, email: staff.email, role: staff.role, avatar: staff.avatar };
      res.json({ user, token: signToken({ id: staff.id, email: staff.email, role: staff.role }) });
      return;
    }

    const staff = await Staff.findOne({ email, status: 'active' });
    if (!staff) {
      res.status(401).json({ error: 'Invalid email or PIN' });
      return;
    }

    const valid = await bcrypt.compare(password, staff.pin);
    if (!valid) {
      res.status(401).json({ error: 'Invalid email or PIN' });
      return;
    }

    const user = { id: staff.id, name: staff.name, email: staff.email, role: staff.role, avatar: staff.avatar };
    res.json({ user, token: signToken({ id: staff.id, email: staff.email, role: staff.role }) });
  } catch (err) {
    next(err);
  }
});

router.post('/login/pin', async (req, res, next) => {
  try {
    const { pin } = req.body as { pin?: string };
    if (!pin) {
      res.status(400).json({ error: 'PIN is required' });
      return;
    }

    if (isDevStoreMode()) {
      const staff = devStore.staff.find((s) => s.pin === pin && s.status === 'active');
      if (!staff) {
        res.status(401).json({ error: 'Invalid PIN' });
        return;
      }
      const user = { id: staff.id, name: staff.name, email: staff.email, role: staff.role, avatar: staff.avatar };
      res.json({ user, token: signToken({ id: staff.id, email: staff.email, role: staff.role }) });
      return;
    }

    const staffList = await Staff.find({ status: 'active' });
    let matched = null;
    for (const staff of staffList) {
      if (await bcrypt.compare(pin, staff.pin)) {
        matched = staff;
        break;
      }
    }

    if (!matched) {
      res.status(401).json({ error: 'Invalid PIN' });
      return;
    }

    const user = { id: matched.id, name: matched.name, email: matched.email, role: matched.role, avatar: matched.avatar };
    res.json({ user, token: signToken({ id: matched.id, email: matched.email, role: matched.role }) });
  } catch (err) {
    next(err);
  }
});

router.get('/me', authMiddleware, async (req, res, next) => {
  try {
    if (isDevStoreMode()) {
      const staff = devStore.staff.find((s) => s.id === req.user!.id && s.status === 'active');
      if (!staff) {
        res.status(401).json({ error: 'User not found' });
        return;
      }
      res.json({ user: { id: staff.id, name: staff.name, email: staff.email, role: staff.role, avatar: staff.avatar } });
      return;
    }

    const staff = await Staff.findOne({ id: req.user!.id, status: 'active' });
    if (!staff) {
      res.status(401).json({ error: 'User not found' });
      return;
    }

    res.json({
      user: { id: staff.id, name: staff.name, email: staff.email, role: staff.role, avatar: staff.avatar },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', authMiddleware, (_req, res) => {
  res.json({ message: 'Logged out' });
});

router.post('/reset-pin', async (req, res, next) => {
  try {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const newPin = String(req.body?.newPin ?? '').trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Valid email is required' });
      return;
    }
    if (!/^\d{4}$/.test(newPin)) {
      res.status(400).json({ error: 'New PIN must be exactly 4 digits' });
      return;
    }

    if (isDevStoreMode()) {
      const staff = devStore.staff.find((s) => s.email.toLowerCase() === email);
      if (!staff) {
        res.status(404).json({ error: 'No account found with this email' });
        return;
      }
      staff.pin = newPin;
      if (staff.status !== 'active') staff.status = 'active';
      res.json({ message: 'PIN reset successfully. You can now sign in.' });
      return;
    }

    const staff = await Staff.findOne({ email });
    if (!staff) {
      res.status(404).json({ error: 'No account found with this email' });
      return;
    }
    staff.pin = await bcrypt.hash(newPin, 10);
    if (staff.status !== 'active') staff.status = 'active';
    await staff.save();
    res.json({ message: 'PIN reset successfully. You can now sign in.' });
  } catch (err) {
    next(err);
  }
});

router.patch('/pin', authMiddleware, async (req, res, next) => {
  try {
    const { currentPin, newPin } = req.body as { currentPin?: string; newPin?: string };
    if (!currentPin || !newPin || !/^\d{4}$/.test(newPin)) {
      res.status(400).json({ error: 'Valid 4-digit current and new PIN required' });
      return;
    }

    if (isDevStoreMode()) {
      const staff = devStore.staff.find((s) => s.id === req.user!.id);
      if (!staff || staff.pin !== currentPin) {
        res.status(401).json({ error: 'Current PIN is incorrect' });
        return;
      }
      staff.pin = newPin;
      res.json({ message: 'PIN updated successfully' });
      return;
    }

    const staff = await Staff.findOne({ id: req.user!.id });
    if (!staff) { res.status(404).json({ error: 'User not found' }); return; }
    const valid = await bcrypt.compare(currentPin, staff.pin);
    if (!valid) { res.status(401).json({ error: 'Current PIN is incorrect' }); return; }
    staff.pin = await bcrypt.hash(newPin, 10);
    await staff.save();
    res.json({ message: 'PIN updated successfully' });
  } catch (err) {
    next(err);
  }
});

export default router;
