import { Router } from 'express';
import { Order, Table } from '../models/index.js';
import { devStore, isDevStoreMode } from '../store/devStore.js';
import { serializeDoc, serializeDocs } from '../utils/serialize.js';

const router = Router();

function deriveOrderStatus(items: Array<{ status: string }>): 'pending' | 'preparing' | 'ready' | 'served' {
  const activeItems = items.filter((item) => item.status !== 'cancelled');
  if (activeItems.length === 0) return 'pending';
  if (activeItems.every((item) => item.status === 'served')) return 'served';
  if (
    activeItems.every((item) => item.status === 'ready' || item.status === 'served') &&
    activeItems.some((item) => item.status === 'ready')
  ) {
    return 'ready';
  }
  if (
    activeItems.some(
      (item) =>
        item.status === 'preparing' ||
        item.status === 'ready' ||
        item.status === 'served'
    )
  ) {
    return 'preparing';
  }
  return 'pending';
}

router.get('/', async (req, res, next) => {
  try {
    if (isDevStoreMode()) {
      let orders = [...devStore.orders];
      // Normalize legacy seed data (where paid was used as fulfillment status).
      // Payment remains represented by paymentStatus.
      orders.forEach((order) => {
        if (order.status !== 'cancelled') {
          order.status = deriveOrderStatus(order.items);
        }
      });
      const { status, date } = req.query;
      if (status) {
        const statuses = String(status).split(',');
        orders = orders.filter((o) => statuses.includes(o.status));
      }
      if (date === 'today') {
        const today = new Date().toDateString();
        orders = orders.filter((o) => new Date(o.createdAt).toDateString() === today);
      }
      res.json(orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      return;
    }

    const { status, date, serverId, tableNumber, limit } = req.query;
    const filter: Record<string, unknown> = {};
    if (status) {
      const statuses = String(status).split(',');
      filter.status = statuses.length === 1 ? statuses[0] : { $in: statuses };
    }
    if (date === 'today') {
      const start = new Date(); start.setHours(0, 0, 0, 0);
      const end = new Date(); end.setHours(23, 59, 59, 999);
      filter.createdAt = { $gte: start, $lte: end };
    }
    if (serverId) filter.serverId = serverId;
    if (tableNumber) filter.tableNumber = Number(tableNumber);
    let query = Order.find(filter).sort({ createdAt: -1 });
    if (limit) query = query.limit(Number(limit));
    const orders = serializeDocs<{
      status: string;
      items: Array<{ status: string }>;
      [key: string]: unknown;
    }>(await query);
    res.json(
      orders.map((order) => ({
        ...order,
        status:
          order.status === 'cancelled'
            ? 'cancelled'
            : deriveOrderStatus(order.items),
      }))
    );
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const now = new Date().toISOString();
    const requestedStatus = req.body.status;
    const fulfillmentStatus =
      requestedStatus === 'paid'
        ? deriveOrderStatus(req.body.items ?? [])
        : requestedStatus ?? deriveOrderStatus(req.body.items ?? []);
    const orderData = {
      ...req.body,
      id: req.body.id ?? `ORD-${String(Date.now()).slice(-6)}`,
      status: fulfillmentStatus,
      paymentStatus: req.body.paymentStatus ?? (requestedStatus === 'paid' ? 'paid' : 'unpaid'),
      createdAt: now,
      updatedAt: now,
      completedAt: fulfillmentStatus === 'served' ? now : req.body.completedAt,
    };

    if (isDevStoreMode()) {
      devStore.orders.unshift(orderData);
      if (orderData.tableNumber) {
        const table = devStore.tables.find((t) => t.number === orderData.tableNumber);
        if (table) { table.status = 'occupied'; table.orderId = orderData.id; }
      }
      res.status(201).json(orderData);
      return;
    }

    const order = await Order.create({
      ...orderData,
      createdAt: new Date(orderData.createdAt),
      updatedAt: new Date(orderData.updatedAt),
      completedAt: orderData.completedAt ? new Date(orderData.completedAt) : undefined,
    });
    if (order.tableNumber) {
      await Table.findOneAndUpdate({ number: order.tableNumber }, { status: 'occupied', orderId: order.id, serverId: order.serverId });
    }
    res.status(201).json(serializeDoc(order));
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/items/:itemId/status', async (req, res, next) => {
  try {
    const { status } = req.body as { status?: string };

    if (isDevStoreMode()) {
      const order = devStore.orders.find((o) => o.id === req.params.id);
      if (!order) { res.status(404).json({ error: 'Order not found' }); return; }
      const item = order.items.find((i) => i.id === req.params.itemId);
      if (!item) { res.status(404).json({ error: 'Order item not found' }); return; }
      item.status = status as typeof item.status;
      order.status = deriveOrderStatus(order.items);
      order.updatedAt = new Date().toISOString();
      if (order.status === 'served') order.completedAt = order.updatedAt;
      res.json(order);
      return;
    }

    const order = await Order.findOne({ id: req.params.id });
    if (!order) { res.status(404).json({ error: 'Order not found' }); return; }
    const item = order.items.find((i) => i.id === req.params.itemId);
    if (!item) { res.status(404).json({ error: 'Order item not found' }); return; }
    item.status = status as typeof item.status;
    order.status = deriveOrderStatus(order.items);
    order.updatedAt = new Date();
    if (order.status === 'served') order.completedAt = order.updatedAt;
    await order.save();
    res.json(serializeDoc(order));
  } catch (err) {
    next(err);
  }
});

router.post('/:id/payment', async (req, res, next) => {
  try {
    const { paymentMethod } = req.body as { paymentMethod?: string };
    const now = new Date().toISOString();

    if (isDevStoreMode()) {
      const order = devStore.orders.find((o) => o.id === req.params.id);
      if (!order) { res.status(404).json({ error: 'Order not found' }); return; }
      if (order.status === 'cancelled') {
        res.status(400).json({ error: 'Cancelled orders cannot be paid' });
        return;
      }
      order.paymentMethod = paymentMethod as typeof order.paymentMethod;
      order.paymentStatus = 'paid';
      // Keep kitchen fulfillment status; payment is tracked separately.
      order.status = deriveOrderStatus(order.items);
      order.updatedAt = now;
      if (order.status === 'served' && !order.completedAt) {
        order.completedAt = now;
      }
      res.json(order);
      return;
    }

    const order = await Order.findOne({ id: req.params.id });
    if (!order) { res.status(404).json({ error: 'Order not found' }); return; }
    if (order.status === 'cancelled') {
      res.status(400).json({ error: 'Cancelled orders cannot be paid' });
      return;
    }
    order.paymentMethod = paymentMethod as typeof order.paymentMethod;
    order.paymentStatus = 'paid';
    order.status = deriveOrderStatus(order.items);
    order.updatedAt = new Date();
    if (order.status === 'served' && !order.completedAt) {
      order.completedAt = order.updatedAt;
    }
    await order.save();
    res.json(serializeDoc(order));
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/cancel', async (req, res, next) => {
  try {
    const now = new Date().toISOString();
    if (isDevStoreMode()) {
      const order = devStore.orders.find((o) => o.id === req.params.id);
      if (!order) { res.status(404).json({ error: 'Order not found' }); return; }
      order.status = 'cancelled';
      order.paymentStatus = 'refunded';
      order.updatedAt = now;
      order.completedAt = now;
      res.json(order);
      return;
    }
    const order = await Order.findOneAndUpdate(
      { id: req.params.id },
      { status: 'cancelled', paymentStatus: 'refunded', updatedAt: new Date(), completedAt: new Date() },
      { new: true }
    );
    if (!order) { res.status(404).json({ error: 'Order not found' }); return; }
    res.json(serializeDoc(order));
  } catch (err) {
    next(err);
  }
});

export default router;
