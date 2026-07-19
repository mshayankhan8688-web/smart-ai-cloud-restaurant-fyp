import { Router } from 'express';
import authRoutes from './auth.js';
import menuRoutes from './menu.js';
import orderRoutes from './orders.js';
import tableRoutes from './tables.js';
import staffRoutes from './staff.js';
import inventoryRoutes from './inventory.js';
import analyticsRoutes from './analytics.js';
import notificationRoutes from './notifications.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use('/auth', authRoutes);

router.use(authMiddleware);
router.use('/menu', menuRoutes);
router.use('/orders', orderRoutes);
router.use('/tables', tableRoutes);
router.use('/staff', staffRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/notifications', notificationRoutes);

export default router;
