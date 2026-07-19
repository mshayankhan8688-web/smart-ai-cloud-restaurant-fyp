import { Router } from 'express';
import {
  SalesRecord, RevenueByCategory, TopSellingItem, OrdersByHour, Order, Table, Staff,
} from '../models/index.js';
import { devStore, isDevStoreMode } from '../store/devStore.js';
import { serializeDocs } from '../utils/serialize.js';

const router = Router();

router.get('/sales', async (req, res, next) => {
  try {
    const period = req.query.period === '30days' ? 30 : 7;
    if (isDevStoreMode()) {
      res.json(devStore.sales.slice(-period));
      return;
    }
    const records = await SalesRecord.find().sort({ date: -1 }).limit(period);
    res.json(serializeDocs(records.reverse()));
  } catch (err) {
    next(err);
  }
});

router.get('/revenue-by-category', async (_req, res, next) => {
  try {
    if (isDevStoreMode()) { res.json(devStore.revenueByCategory); return; }
    res.json(serializeDocs(await RevenueByCategory.find().sort({ value: -1 })));
  } catch (err) { next(err); }
});

router.get('/top-selling-items', async (req, res, next) => {
  try {
    const limit = Number(req.query.limit ?? 10);
    if (isDevStoreMode()) { res.json(devStore.topSellingItems.slice(0, limit)); return; }
    res.json(serializeDocs(await TopSellingItem.find().sort({ quantity: -1 }).limit(limit)));
  } catch (err) { next(err); }
});

router.get('/orders-by-hour', async (_req, res, next) => {
  try {
    if (isDevStoreMode()) { res.json(devStore.ordersByHour); return; }
    res.json(serializeDocs(await OrdersByHour.find()));
  } catch (err) { next(err); }
});

router.get('/dashboard', async (_req, res, next) => {
  try {
    if (isDevStoreMode()) {
      const today = new Date().toDateString();
      const todayOrders = devStore.orders.filter((o) => new Date(o.createdAt).toDateString() === today);
      const todayRevenue = todayOrders
        .filter((o) => o.paymentStatus === 'paid' || o.status === 'paid')
        .reduce((s, o) => s + o.total, 0);
      const last7 = devStore.sales.slice(-7);
      const prevWeekRevenue = last7.reduce((s, d) => s + d.revenue, 0) / Math.max(last7.length, 1);
      const avgOrders7 = last7.reduce((s, d) => s + d.orders, 0) / Math.max(last7.length, 1);
      const activeTables = devStore.tables.filter((t) => t.status === 'occupied').length;
      const totalTables = devStore.tables.length;
      const activeStaff = devStore.staff.filter((s) => s.status === 'active').length;
      const totalStaff = devStore.staff.length;
      res.json({
        todayRevenue, todayOrders: todayOrders.length, activeTables, totalTables, activeStaff, totalStaff,
        revenueChange: prevWeekRevenue > 0 ? Math.round(((todayRevenue - prevWeekRevenue) / prevWeekRevenue) * 100) : 0,
        ordersChange: avgOrders7 > 0 ? Math.round(((todayOrders.length - avgOrders7) / avgOrders7) * 100) : 0,
        tablesChange: totalTables > 0 ? Math.round((activeTables / totalTables) * 100) : 0,
        staffChange: totalStaff > 0 ? Math.round((activeStaff / totalStaff) * 100) : 0,
      });
      return;
    }

    const start = new Date(); start.setHours(0, 0, 0, 0);
    const end = new Date(); end.setHours(23, 59, 59, 999);
    const todayOrders = await Order.find({ createdAt: { $gte: start, $lte: end } });
    const todayRevenue = todayOrders
      .filter((o) => o.paymentStatus === 'paid' || o.status === 'paid')
      .reduce((sum, o) => sum + o.total, 0);
    const last7 = await SalesRecord.find().sort({ date: -1 }).limit(7);
    const prevWeekRevenue = last7.reduce((s, d) => s + d.revenue, 0) / Math.max(last7.length, 1);
    const avgOrders7 = last7.reduce((s, d) => s + d.orders, 0) / Math.max(last7.length, 1);
    const activeTables = await Table.countDocuments({ status: 'occupied' });
    const totalTables = await Table.countDocuments();
    const activeStaff = await Staff.countDocuments({ status: 'active' });
    const totalStaff = await Staff.countDocuments();
    res.json({
      todayRevenue, todayOrders: todayOrders.length, activeTables, totalTables, activeStaff, totalStaff,
      revenueChange: prevWeekRevenue > 0 ? Math.round(((todayRevenue - prevWeekRevenue) / prevWeekRevenue) * 100) : 0,
      ordersChange: avgOrders7 > 0 ? Math.round(((todayOrders.length - avgOrders7) / avgOrders7) * 100) : 0,
      tablesChange: totalTables > 0 ? Math.round((activeTables / totalTables) * 100) : 0,
      staffChange: totalStaff > 0 ? Math.round((activeStaff / totalStaff) * 100) : 0,
    });
  } catch (err) { next(err); }
});

router.get('/reports/summary', async (req, res, next) => {
  try {
    const period = req.query.period === 'month' ? 30 : 7;
    if (isDevStoreMode()) {
      const salesData = devStore.sales.slice(-period);
      const totalRevenue = salesData.reduce((s, d) => s + d.revenue, 0);
      const totalOrders = salesData.reduce((s, d) => s + d.orders, 0);
      res.json({ salesData, totalRevenue, totalOrders, avgOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0 });
      return;
    }
    const records = await SalesRecord.find().sort({ date: -1 }).limit(period);
    const salesData = serializeDocs(records.reverse());
    const totalRevenue = salesData.reduce((s, d) => s + (d.revenue as number), 0);
    const totalOrders = salesData.reduce((s, d) => s + (d.orders as number), 0);
    res.json({ salesData, totalRevenue, totalOrders, avgOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0 });
  } catch (err) { next(err); }
});

export default router;
