import { staffMembers } from '../../../src/data/staff.js';
import { menuCategories, menuItems } from '../../../src/data/menu.js';
import { sampleOrders } from '../../../src/data/orders.js';
import { tables } from '../../../src/data/tables.js';
import { inventoryItems } from '../../../src/data/inventory.js';
import {
  last30DaysSales,
  revenueByCategory,
  topSellingItems,
  ordersByHour,
} from '../../../src/data/sales.js';
import { customerFeedback } from '../../../src/data/feedback.js';

export const devStore = {
  staff: staffMembers.map((s) => ({ ...s })),
  menuCategories: menuCategories.map((c) => ({ ...c })),
  menuItems: menuItems.map((m) => ({ ...m })),
  orders: sampleOrders.map((o) => ({ ...o })),
  tables: tables.map((t) => ({ ...t })),
  inventory: inventoryItems.map((i) => ({ ...i })),
  sales: last30DaysSales.map((s) => ({ ...s })),
  revenueByCategory: revenueByCategory.map((r) => ({ ...r })),
  topSellingItems: topSellingItems.map((t) => ({ ...t })),
  ordersByHour: ordersByHour.map((o) => ({ ...o })),
  feedback: customerFeedback.map((f) => ({ ...f })),
  notifications: [
    { id: 'notif-001', title: 'Low Stock Alert', message: 'Fresh Basil is below minimum quantity', type: 'inventory', read: false, createdAt: new Date().toISOString() },
    { id: 'notif-002', title: 'New Order', message: 'Table 11 placed a new order', type: 'order', read: false, createdAt: new Date().toISOString() },
  ],
};

export function isDevStoreMode(): boolean {
  return process.env.USE_MEMORY_DB === 'true';
}

/** Reset in-memory staff to seed defaults (dev/demo). */
export function resetDevStoreStaff(): void {
  devStore.staff = staffMembers.map((s) => ({ ...s }));
}
