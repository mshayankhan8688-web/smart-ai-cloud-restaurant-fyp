import { Router } from 'express';
import {
  SalesRecord, RevenueByCategory, TopSellingItem, OrdersByHour, Order, Table, Staff, InventoryItem,
} from '../models/index.js';
import { devStore, isDevStoreMode } from '../store/devStore.js';
import { serializeDocs } from '../utils/serialize.js';
import { generateSalesForecast } from '../services/salesForecast.js';
import { generateSentimentReport } from '../services/sentimentAnalysis.js';
import { generateWasteRevenueAnalysis } from '../services/wasteRevenueAnalysis.js';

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

router.get('/forecast', async (req, res, next) => {
  try {
    const days = Number(req.query.days) === 14 ? 14 : 7;
    let history: { date: string; revenue: number; orders: number }[];

    if (isDevStoreMode()) {
      history = devStore.sales.map((s) => ({
        date: s.date,
        revenue: s.revenue,
        orders: s.orders,
      }));
    } else {
      const records = await SalesRecord.find().sort({ date: 1 }).limit(60);
      history = serializeDocs<{ date: string; revenue: number; orders: number }>(records).map((s) => ({
        date: s.date,
        revenue: s.revenue,
        orders: s.orders,
      }));
    }

    if (history.length < 14) {
      res.status(400).json({ error: 'Need at least 14 days of sales history for forecasting' });
      return;
    }

    res.json(generateSalesForecast(history, days));
  } catch (err) {
    next(err);
  }
});

router.get('/sentiment', async (req, res, next) => {
  try {
    const period = req.query.period === 'month' ? 'month' : 'week';
    const source = isDevStoreMode() ? devStore.feedback : devStore.feedback;
    res.json(generateSentimentReport(source, period));
  } catch (err) {
    next(err);
  }
});

router.get('/waste-revenue', async (req, res, next) => {
  try {
    const period = req.query.period === 'month' ? 'month' : 'week';

    if (isDevStoreMode()) {
      res.json(
        generateWasteRevenueAnalysis({
          period,
          sales: devStore.sales.map((s) => ({
            date: s.date,
            revenue: s.revenue,
            orders: s.orders,
            profit: s.profit,
          })),
          inventory: devStore.inventory.map((i) => ({
            id: i.id,
            name: i.name,
            category: i.category,
            unit: i.unit,
            quantity: i.quantity,
            minQuantity: i.minQuantity,
            maxQuantity: i.maxQuantity,
            costPerUnit: i.costPerUnit,
            expiryDate: i.expiryDate,
          })),
          hourlyOrders: devStore.ordersByHour.map((h) => ({ hour: h.hour, orders: h.orders })),
          categories: devStore.revenueByCategory.map((c) => ({ name: c.name, value: c.value })),
          topItems: devStore.topSellingItems.map((t) => ({
            name: t.name,
            quantity: t.quantity,
            revenue: t.revenue,
          })),
        })
      );
      return;
    }

    const [sales, inventory, hourly, categories, topItems] = await Promise.all([
      SalesRecord.find().sort({ date: -1 }).limit(period === 'month' ? 30 : 7),
      InventoryItem.find(),
      OrdersByHour.find(),
      RevenueByCategory.find(),
      TopSellingItem.find().sort({ quantity: -1 }).limit(10),
    ]);

    res.json(
      generateWasteRevenueAnalysis({
        period,
        sales: serializeDocs<{ date: string; revenue: number; orders: number; profit: number }>(sales.reverse()).map(
          (s) => ({
            date: s.date,
            revenue: s.revenue,
            orders: s.orders,
            profit: s.profit ?? s.revenue * 0.4,
          })
        ),
        inventory: serializeDocs<{
          id: string;
          name: string;
          category: string;
          unit: string;
          quantity: number;
          minQuantity: number;
          maxQuantity: number;
          costPerUnit: number;
          expiryDate?: string;
        }>(inventory),
        hourlyOrders: serializeDocs<{ hour: string; orders: number }>(hourly),
        categories: serializeDocs<{ name: string; value: number }>(categories),
        topItems: serializeDocs<{ name: string; quantity: number; revenue: number }>(topItems),
      })
    );
  } catch (err) {
    next(err);
  }
});

export default router;
