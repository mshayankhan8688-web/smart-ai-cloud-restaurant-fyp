import type { SalesData } from './types.js';

const today = new Date();

function formatDate(daysOffset: number): string {
  const d = new Date(today);
  d.setDate(d.getDate() - daysOffset);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export const last30DaysSales: SalesData[] = [
  { date: formatDate(29), revenue: 1245.80, orders: 18, averageOrderValue: 69.21, profit: 498.32 },
  { date: formatDate(28), revenue: 987.50, orders: 14, averageOrderValue: 70.54, profit: 395.00 },
  { date: formatDate(27), revenue: 1567.20, orders: 22, averageOrderValue: 71.24, profit: 626.88 },
  { date: formatDate(26), revenue: 1123.40, orders: 16, averageOrderValue: 70.21, profit: 449.36 },
  { date: formatDate(25), revenue: 1892.60, orders: 26, averageOrderValue: 72.79, profit: 757.04 },
  { date: formatDate(24), revenue: 1345.90, orders: 19, averageOrderValue: 70.84, profit: 538.36 },
  { date: formatDate(23), revenue: 2100.00, orders: 28, averageOrderValue: 75.00, profit: 840.00 },
  { date: formatDate(22), revenue: 1567.30, orders: 21, averageOrderValue: 74.63, profit: 626.92 },
  { date: formatDate(21), revenue: 1789.50, orders: 24, averageOrderValue: 74.56, profit: 715.80 },
  { date: formatDate(20), revenue: 1123.60, orders: 15, averageOrderValue: 74.91, profit: 449.44 },
  { date: formatDate(19), revenue: 2134.80, orders: 29, averageOrderValue: 73.61, profit: 853.92 },
  { date: formatDate(18), revenue: 1456.20, orders: 20, averageOrderValue: 72.81, profit: 582.48 },
  { date: formatDate(17), revenue: 1678.90, orders: 23, averageOrderValue: 72.99, profit: 671.56 },
  { date: formatDate(16), revenue: 1234.50, orders: 17, averageOrderValue: 72.62, profit: 493.80 },
  { date: formatDate(15), revenue: 1987.60, orders: 27, averageOrderValue: 73.61, profit: 795.04 },
  { date: formatDate(14), revenue: 1432.10, orders: 20, averageOrderValue: 71.61, profit: 572.84 },
  { date: formatDate(13), revenue: 1876.40, orders: 25, averageOrderValue: 75.06, profit: 750.56 },
  { date: formatDate(12), revenue: 2345.60, orders: 31, averageOrderValue: 75.66, profit: 938.24 },
  { date: formatDate(11), revenue: 1567.80, orders: 21, averageOrderValue: 74.66, profit: 627.12 },
  { date: formatDate(10), revenue: 1890.20, orders: 26, averageOrderValue: 72.70, profit: 756.08 },
  { date: formatDate(9), revenue: 2234.50, orders: 30, averageOrderValue: 74.48, profit: 893.80 },
  { date: formatDate(8), revenue: 1678.30, orders: 23, averageOrderValue: 72.97, profit: 671.32 },
  { date: formatDate(7), revenue: 1456.70, orders: 20, averageOrderValue: 72.84, profit: 582.68 },
  { date: formatDate(6), revenue: 2567.80, orders: 34, averageOrderValue: 75.52, profit: 1027.12 },
  { date: formatDate(5), revenue: 1890.40, orders: 26, averageOrderValue: 72.71, profit: 756.16 },
  { date: formatDate(4), revenue: 2134.60, orders: 29, averageOrderValue: 73.61, profit: 853.84 },
  { date: formatDate(3), revenue: 1678.90, orders: 23, averageOrderValue: 72.99, profit: 671.56 },
  { date: formatDate(2), revenue: 1987.30, orders: 27, averageOrderValue: 73.60, profit: 794.92 },
  { date: formatDate(1), revenue: 2345.60, orders: 32, averageOrderValue: 73.30, profit: 938.24 },
  { date: formatDate(0), revenue: 1876.50, orders: 18, averageOrderValue: 75.06, profit: 750.60 },
];

export const last7DaysSales: SalesData[] = last30DaysSales.slice(-7);

export const revenueByCategory = [
  { name: 'Main Course', value: 8560, color: '#ef4444' },
  { name: 'Pizza', value: 4520, color: '#f97316' },
  { name: 'Pasta', value: 3450, color: '#eab308' },
  { name: 'Starters', value: 2890, color: '#22c55e' },
  { name: 'Seafood', value: 2340, color: '#06b6d4' },
  { name: 'Beverages', value: 1980, color: '#3b82f6' },
  { name: 'Desserts', value: 1560, color: '#8b5cf6' },
  { name: 'Salads', value: 890, color: '#ec4899' },
  { name: 'Specials', value: 3210, color: '#f43f5e' },
];

export const topSellingItems = [
  { name: 'Grilled Ribeye Steak', quantity: 142, revenue: 4684.58 },
  { name: 'Wagyu Burger', quantity: 98, revenue: 2449.02 },
  { name: 'Margherita DOP', quantity: 87, revenue: 1304.13 },
  { name: 'Spaghetti Carbonara', quantity: 76, revenue: 1291.24 },
  { name: 'Wild Mushroom Risotto', quantity: 72, revenue: 1367.28 },
  { name: 'Seafood Platter for Two', quantity: 45, revenue: 2249.55 },
  { name: 'Calamari Fritti', quantity: 68, revenue: 815.32 },
  { name: 'Tiramisu', quantity: 92, revenue: 827.08 },
];

export const ordersByHour = [
  { hour: '10AM', orders: 12 },
  { hour: '11AM', orders: 18 },
  { hour: '12PM', orders: 45 },
  { hour: '1PM', orders: 52 },
  { hour: '2PM', orders: 38 },
  { hour: '3PM', orders: 15 },
  { hour: '4PM', orders: 10 },
  { hour: '5PM', orders: 28 },
  { hour: '6PM', orders: 55 },
  { hour: '7PM', orders: 68 },
  { hour: '8PM', orders: 72 },
  { hour: '9PM', orders: 48 },
  { hour: '10PM', orders: 22 },
];
