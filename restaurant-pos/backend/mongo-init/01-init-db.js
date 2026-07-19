db = db.getSiblingDB('savory_bites');

db.createCollection('menucategories');
db.createCollection('menuitems');
db.createCollection('orders');
db.createCollection('staff');
db.createCollection('tables');
db.createCollection('inventoryitems');
db.createCollection('salesrecords');
db.createCollection('revenuebycategories');
db.createCollection('topsellingitems');
db.createCollection('ordersbyhours');
db.createCollection('notifications');

db.menucategories.createIndex({ id: 1 }, { unique: true });
db.menuitems.createIndex({ id: 1 }, { unique: true });
db.menuitems.createIndex({ category: 1 });
db.menuitems.createIndex({ available: 1 });
db.orders.createIndex({ id: 1 }, { unique: true });
db.orders.createIndex({ status: 1 });
db.orders.createIndex({ createdAt: -1 });
db.orders.createIndex({ serverId: 1 });
db.orders.createIndex({ tableNumber: 1 });
db.staff.createIndex({ id: 1 }, { unique: true });
db.staff.createIndex({ email: 1 }, { unique: true });
db.staff.createIndex({ role: 1 });
db.tables.createIndex({ id: 1 }, { unique: true });
db.tables.createIndex({ number: 1 }, { unique: true });
db.tables.createIndex({ status: 1 });
db.inventoryitems.createIndex({ id: 1 }, { unique: true });
db.inventoryitems.createIndex({ category: 1 });
db.salesrecords.createIndex({ date: 1 }, { unique: true });
db.notifications.createIndex({ read: 1 });
db.notifications.createIndex({ createdAt: -1 });

print('Savory Bites database initialized with collections and indexes.');
