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

async function main(): Promise<void> {
  try {
    await connectDatabase();

    console.log('\n--- Savory Bites MongoDB Status ---');
    console.log(`Database: ${MenuCategory.db.name}`);
    console.log(`Host: ${MenuCategory.db.host}:${MenuCategory.db.port}\n`);

    for (const Model of COLLECTIONS) {
      const count = await Model.countDocuments();
      const indexes = await Model.collection.indexes();
      console.log(`${Model.collection.name}:`);
      console.log(`  Documents: ${count}`);
      console.log(`  Indexes: ${indexes.map((i) => i.name).join(', ')}`);
    }

    console.log('\n-----------------------------------\n');
  } catch (error) {
    console.error('Status check failed:', error);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

main();
