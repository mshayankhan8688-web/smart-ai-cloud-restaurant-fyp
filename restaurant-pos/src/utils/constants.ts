export const TAX_RATE = 0.10;
export const SERVICE_CHARGE_RATE = 0.05;
export const MAX_DISCOUNT = 100;
export const MIN_ORDER_AMOUNT = 0;

export const ORDER_STATUSES = [
  { value: 'all', label: 'All Orders', color: 'bg-secondary-500' },
  { value: 'pending', label: 'Pending', color: 'bg-yellow-500' },
  { value: 'preparing', label: 'Preparing', color: 'bg-blue-500' },
  { value: 'ready', label: 'Ready', color: 'bg-green-500' },
  { value: 'served', label: 'Served', color: 'bg-purple-500' },
  { value: 'paid', label: 'Paid', color: 'bg-emerald-500' },
  { value: 'cancelled', label: 'Cancelled', color: 'bg-red-500' },
];

export const ITEM_STATUSES = [
  { value: 'pending', label: 'Pending', color: 'bg-yellow-500' },
  { value: 'preparing', label: 'Preparing', color: 'bg-blue-500' },
  { value: 'ready', label: 'Ready', color: 'bg-green-500' },
  { value: 'served', label: 'Served', color: 'bg-purple-500' },
  { value: 'cancelled', label: 'Cancelled', color: 'bg-red-500' },
];

export const TABLE_STATUSES = [
  { value: 'available', label: 'Available', color: 'bg-green-500' },
  { value: 'occupied', label: 'Occupied', color: 'bg-red-500' },
  { value: 'reserved', label: 'Reserved', color: 'bg-blue-500' },
  { value: 'cleaning', label: 'Cleaning', color: 'bg-yellow-500' },
];

export const STAFF_ROLES = [
  { value: 'admin', label: 'Admin' },
  { value: 'manager', label: 'Manager' },
  { value: 'chef', label: 'Chef' },
  { value: 'server', label: 'Server' },
  { value: 'cashier', label: 'Cashier' },
];

export const SECTION_NAMES = ['Main Hall', 'Window Side', 'VIP Room', 'Terrace'];

export const APP_NAME = 'Smart AI Integrated Cloud_Based Restaurant Management System';
export const APP_TAGLINE = 'AI-Powered Restaurant Management';
export const APP_SYSTEM_NAME = 'AI-Driven Restaurant Management System';

export const KEYBOARD_SHORTCUTS = [
  { key: 'Ctrl+K', description: 'Open search' },
  { key: 'Esc', description: 'Close modal / Cancel' },
  { key: 'Ctrl+N', description: 'New order' },
  { key: 'Ctrl+P', description: 'Print receipt' },
  { key: 'F2', description: 'Focus search' },
  { key: 'F5', description: 'Refresh data' },
];
