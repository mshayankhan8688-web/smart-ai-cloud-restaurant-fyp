import type { Order } from '@/types';

export type FulfillmentStatus = 'pending' | 'preparing' | 'ready' | 'served' | 'cancelled';

/**
 * Derive fulfillment from item statuses so legacy paid orders and kitchen
 * updates are counted accurately even when the parent status is stale.
 */
export function getFulfillmentStatus(order: Order): FulfillmentStatus {
  if (order.status === 'cancelled') return 'cancelled';

  const items = order.items.filter((item) => item.status !== 'cancelled');
  if (items.length === 0) return 'cancelled';

  if (items.every((item) => item.status === 'served')) return 'served';
  if (
    items.every((item) => item.status === 'ready' || item.status === 'served') &&
    items.some((item) => item.status === 'ready')
  ) {
    return 'ready';
  }
  if (
    items.some(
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

export function isToday(date: string): boolean {
  return new Date(date).toDateString() === new Date().toDateString();
}

export function isYesterday(date: string): boolean {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return new Date(date).toDateString() === yesterday.toDateString();
}

/** Percentage change vs a baseline, rounded. Returns 0 when baseline is 0. */
export function percentChange(current: number, previous: number): number {
  if (previous <= 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

export interface OrderMetrics {
  totalOrders: number;
  paidOrders: number;
  unpaidOrders: number;
  cancelledOrders: number;
  itemsSold: number;
  grossRevenue: number;
  paidRevenue: number;
  avgOrderValue: number;
  completionRate: number;
  typeBreakdown: { dineIn: number; takeaway: number; delivery: number };
}

/** Live order analytics computed from the shared order store. */
export function getOrderMetrics(orders: Order[]): OrderMetrics {
  const active = orders.filter((o) => getFulfillmentStatus(o) !== 'cancelled');
  const paid = orders.filter((o) => o.paymentStatus === 'paid');
  const served = orders.filter((o) => getFulfillmentStatus(o) === 'served');

  const itemsSold = active.reduce(
    (sum, order) =>
      sum +
      order.items
        .filter((item) => item.status !== 'cancelled')
        .reduce((s, item) => s + item.quantity, 0),
    0
  );

  const grossRevenue = active.reduce((sum, o) => sum + o.total, 0);
  const paidRevenue = paid.reduce((sum, o) => sum + o.total, 0);

  return {
    totalOrders: orders.length,
    paidOrders: paid.length,
    unpaidOrders: orders.filter((o) => o.paymentStatus === 'unpaid').length,
    cancelledOrders: orders.filter((o) => getFulfillmentStatus(o) === 'cancelled').length,
    itemsSold,
    grossRevenue,
    paidRevenue,
    avgOrderValue: active.length > 0 ? grossRevenue / active.length : 0,
    completionRate: active.length > 0 ? Math.round((served.length / active.length) * 100) : 0,
    typeBreakdown: {
      dineIn: orders.filter((o) => o.orderType === 'dine-in').length,
      takeaway: orders.filter((o) => o.orderType === 'takeaway').length,
      delivery: orders.filter((o) => o.orderType === 'delivery').length,
    },
  };
}

export function getStatusCounts(orders: Order[]) {
  const counts: Record<FulfillmentStatus, number> = {
    pending: 0,
    preparing: 0,
    ready: 0,
    served: 0,
    cancelled: 0,
  };

  orders.forEach((order) => {
    counts[getFulfillmentStatus(order)] += 1;
  });

  return counts;
}
