import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import {
  MenuCategory,
  MenuItem,
  Order,
  Staff,
  Table,
  InventoryItem,
  SalesRecord,
  RevenueByCategory,
  TopSellingItem,
  OrdersByHour,
  Notification,
} from '../models/index.js';

import { menuCategories, menuItems } from '../../../src/data/menu.js';
import { sampleOrders } from '../../../src/data/orders.js';
import { staffMembers } from '../../../src/data/staff.js';
import { tables } from '../../../src/data/tables.js';
import { inventoryItems } from '../../../src/data/inventory.js';
import {
  last30DaysSales,
  revenueByCategory,
  topSellingItems,
  ordersByHour,
} from '../../../src/data/sales.js';

const sampleNotifications = [
  {
    id: 'notif-001',
    title: 'Low Stock Alert',
    message: 'Fresh Basil is below minimum quantity (2/5 bunches)',
    type: 'inventory' as const,
    read: false,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: 'notif-002',
    title: 'New Order',
    message: 'Table 11 placed a new order (ORD-003)',
    type: 'order' as const,
    read: false,
    createdAt: new Date(Date.now() - 1.5 * 60 * 60 * 1000),
  },
  {
    id: 'notif-003',
    title: 'Order Ready',
    message: 'Order ORD-002 is ready for serving at Table 6',
    type: 'order' as const,
    read: true,
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
  },
  {
    id: 'notif-004',
    title: 'Staff Schedule',
    message: 'Evening shift starts in 30 minutes',
    type: 'staff' as const,
    read: false,
    createdAt: new Date(Date.now() - 30 * 60 * 1000),
  },
  {
    id: 'notif-005',
    title: 'System Update',
    message: 'POS system backup completed successfully',
    type: 'system' as const,
    read: true,
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
  },
];

const COLLECTIONS = [
  MenuCategory,
  MenuItem,
  Order,
  Staff,
  Table,
  InventoryItem,
  SalesRecord,
  RevenueByCategory,
  TopSellingItem,
  OrdersByHour,
  Notification,
] as const;

export async function clearDatabase(): Promise<void> {
  console.log('Clearing existing data...');
  for (const Model of COLLECTIONS) {
    await Model.deleteMany({});
  }
}

export async function ensureSeeded(): Promise<void> {
  const existing = await MenuItem.countDocuments();
  if (existing > 0) return;
  console.log('Empty database detected — seeding sample data...');
  await seedDatabase();
  console.log('Database seeded successfully.');
}

async function seedDatabase(): Promise<void> {
  console.log('Seeding menu categories...');
  await MenuCategory.insertMany(menuCategories);

  console.log('Seeding menu items...');
  await MenuItem.insertMany(menuItems);

  console.log('Seeding staff (hashing PINs)...');
  const hashedStaff = await Promise.all(
    staffMembers.map(async (member) => ({
      ...member,
      pin: await bcrypt.hash(member.pin, 10),
    }))
  );
  await Staff.insertMany(hashedStaff);

  console.log('Seeding tables...');
  await Table.insertMany(tables);

  console.log('Seeding inventory...');
  await InventoryItem.insertMany(inventoryItems);

  console.log('Seeding orders...');
  const orders = sampleOrders.map((order) => ({
    ...order,
    createdAt: new Date(order.createdAt),
    updatedAt: new Date(order.updatedAt),
    completedAt: order.completedAt ? new Date(order.completedAt) : undefined,
  }));
  await Order.insertMany(orders);

  console.log('Seeding sales records...');
  await SalesRecord.insertMany(last30DaysSales);

  console.log('Seeding analytics...');
  await RevenueByCategory.insertMany(revenueByCategory);
  await TopSellingItem.insertMany(topSellingItems);
  await OrdersByHour.insertMany(ordersByHour);

  console.log('Seeding notifications...');
  await Notification.insertMany(sampleNotifications);
}

async function printSummary(): Promise<void> {
  const counts = await Promise.all(
    COLLECTIONS.map(async (Model) => ({
      name: Model.collection.name,
      count: await Model.countDocuments(),
    }))
  );

  console.log('\n--- Database Summary ---');
  for (const { name, count } of counts) {
    console.log(`  ${name}: ${count} documents`);
  }
  console.log('------------------------\n');
}

async function main(): Promise<void> {
  const shouldReset = process.argv.includes('--reset');

  try {
    await connectDatabase();

    if (shouldReset) {
      await clearDatabase();
    } else {
      const existing = await MenuItem.countDocuments();
      if (existing > 0) {
        console.log('Database already contains data. Use --reset to re-seed.');
        await printSummary();
        return;
      }
    }

    await seedDatabase();
    await printSummary();
    console.log('Database seeded successfully!');
  } catch (error) {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

const isSeedScript = process.argv[1]?.replace(/\\/g, '/').includes('seed.ts');
if (isSeedScript) {
  main();
}
