import { devStore, isDevStoreMode } from '../store/devStore.js';
import {
  Order, Table, InventoryItem, MenuItem,
} from '../models/index.js';

export interface RestaurantSnapshot {
  todayRevenue: number;
  todayOrders: number;
  paidOrdersToday: number;
  activeTables: number;
  totalTables: number;
  lowStockItems: string[];
  popularItems: string[];
  topSelling: string[];
  pendingKitchenOrders: number;
}

export async function getRestaurantSnapshot(): Promise<RestaurantSnapshot> {
  const today = new Date().toDateString();

  if (isDevStoreMode()) {
    const todayOrders = devStore.orders.filter((o) => new Date(o.createdAt).toDateString() === today);
    const paidToday = todayOrders.filter((o) => o.status === 'paid');
    const lowStock = devStore.inventory
      .filter((i) => i.quantity <= i.minQuantity)
      .map((i) => `${i.name} (${i.quantity} ${i.unit})`);
    const popular = devStore.menuItems.filter((m) => m.isPopular).slice(0, 5).map((m) => m.name);
    const topSelling = devStore.topSellingItems.slice(0, 5).map((t) => `${t.name} (${t.quantity} sold)`);
    const pendingKitchen = devStore.orders.filter(
      (o) => o.status === 'pending' || o.status === 'preparing'
    ).length;

    return {
      todayRevenue: paidToday.reduce((s, o) => s + o.total, 0),
      todayOrders: todayOrders.length,
      paidOrdersToday: paidToday.length,
      activeTables: devStore.tables.filter((t) => t.status === 'occupied').length,
      totalTables: devStore.tables.length,
      lowStockItems: lowStock,
      popularItems: popular,
      topSelling,
      pendingKitchenOrders: pendingKitchen,
    };
  }

  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);

  const [todayOrders, tables, inventory, menuItems, topItems] = await Promise.all([
    Order.find({ createdAt: { $gte: start.toISOString(), $lte: end.toISOString() } }),
    Table.find(),
    InventoryItem.find(),
    MenuItem.find({ isPopular: true }).limit(5),
    import('../models/index.js').then((m) => m.TopSellingItem.find().sort({ quantity: -1 }).limit(5)),
  ]);

  const paidToday = todayOrders.filter((o) => o.status === 'paid');
  const lowStock = inventory
    .filter((i) => i.quantity <= i.minQuantity)
    .map((i) => `${i.name} (${i.quantity} ${i.unit})`);

  return {
    todayRevenue: paidToday.reduce((s, o) => s + o.total, 0),
    todayOrders: todayOrders.length,
    paidOrdersToday: paidToday.length,
    activeTables: tables.filter((t) => t.status === 'occupied').length,
    totalTables: tables.length,
    lowStockItems: lowStock,
    popularItems: menuItems.map((m) => m.name),
    topSelling: topItems.map((t) => `${t.name} (${t.quantity} sold)`),
    pendingKitchenOrders: todayOrders.filter((o) => o.status === 'pending' || o.status === 'preparing').length,
  };
}

export function buildSystemContext(snapshot: RestaurantSnapshot, userRole?: string): string {
  return `You are the AI assistant for Smart AI Integrated Cloud_Based Restaurant Management System.
The logged-in user role is: ${userRole ?? 'staff'}.

Live restaurant data:
- Today's revenue: $${snapshot.todayRevenue.toFixed(2)}
- Today's orders: ${snapshot.todayOrders} (${snapshot.paidOrdersToday} paid)
- Active tables: ${snapshot.activeTables}/${snapshot.totalTables}
- Kitchen pending orders: ${snapshot.pendingKitchenOrders}
- Low stock: ${snapshot.lowStockItems.length ? snapshot.lowStockItems.join(', ') : 'none'}
- Popular menu items: ${snapshot.popularItems.join(', ') || 'n/a'}
- Top selling items: ${snapshot.topSelling.join(', ') || 'n/a'}

Help with POS tasks: placing orders, payments, kitchen display, inventory, reports, and staff workflows.
Keep answers concise, friendly, and actionable. Use $ for currency.`;
}
