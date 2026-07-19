import type { AuthUser } from '@/types';
import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard,
  ClipboardList,
  CookingPot,
  ShoppingCart,
  UtensilsCrossed,
  Users,
  Package,
  BarChart3,
  Settings,
  Brain,
} from 'lucide-react';

export type UserRole = AuthUser['role'];

export type PanelType = 'admin' | 'staff';

export interface NavItem {
  to: string;
  icon: LucideIcon;
  label: string;
  roles: UserRole[];
}

/** Admin = full business control. Everyone else uses the staff panel. */
export function getPanelType(role: UserRole): PanelType {
  return role === 'admin' ? 'admin' : 'staff';
}

export function isAdminPanel(role: UserRole): boolean {
  return role === 'admin';
}

export function getPanelLabel(role: UserRole): string {
  return isAdminPanel(role) ? 'Admin Panel' : 'Staff Panel';
}

export function getRoleLabel(role: UserRole): string {
  const labels: Record<UserRole, string> = {
    admin: 'Administrator',
    manager: 'Manager',
    server: 'Server',
    chef: 'Chef',
    cashier: 'Cashier',
  };
  return labels[role];
}

export const routeRoles: Record<string, UserRole[]> = {
  '/dashboard': ['admin', 'manager', 'server', 'chef', 'cashier'],
  '/pos': ['admin', 'manager', 'server', 'cashier'],
  '/kitchen': ['admin', 'manager', 'chef'],
  '/orders': ['admin', 'manager', 'server', 'chef', 'cashier'],
  '/manage-menu': ['admin', 'manager'],
  '/inventory': ['admin', 'manager', 'chef'],
  '/staff': ['admin'],
  '/reports': ['admin'],
  '/ai-features': ['admin'],
  '/settings': ['admin', 'manager', 'server', 'chef', 'cashier'],
};

export function canAccessRoute(role: UserRole, path: string): boolean {
  const allowed = routeRoles[path];
  return Boolean(allowed?.includes(role));
}

export function getDefaultRoute(role: UserRole): string {
  return '/dashboard';
}

const allNavItems: NavItem[] = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['admin', 'manager', 'server', 'chef', 'cashier'] },
  { to: '/pos', icon: ShoppingCart, label: 'POS System', roles: ['admin', 'manager', 'server', 'cashier'] },
  { to: '/kitchen', icon: CookingPot, label: 'Kitchen Display', roles: ['admin', 'manager', 'chef'] },
  { to: '/orders', icon: ClipboardList, label: 'Orders', roles: ['admin', 'manager', 'server', 'chef', 'cashier'] },
  { to: '/manage-menu', icon: UtensilsCrossed, label: 'Manage Menu', roles: ['admin', 'manager'] },
  { to: '/inventory', icon: Package, label: 'Inventory', roles: ['admin', 'manager', 'chef'] },
  { to: '/staff', icon: Users, label: 'Staff Management', roles: ['admin'] },
  { to: '/ai-features', icon: Brain, label: 'AI Features', roles: ['admin'] },
  { to: '/reports', icon: BarChart3, label: 'Reports', roles: ['admin'] },
];

const bottomNavItems: NavItem[] = [
  { to: '/settings', icon: Settings, label: 'Settings', roles: ['admin', 'manager', 'server', 'chef', 'cashier'] },
];

export function getNavItemsForRole(role: UserRole): NavItem[] {
  return allNavItems.filter((item) => item.roles.includes(role));
}

export function getBottomNavItemsForRole(role: UserRole): NavItem[] {
  return bottomNavItems.filter((item) => item.roles.includes(role));
}

export const staffRoleTasks: Record<Exclude<UserRole, 'admin'>, string[]> = {
  manager: [
    'Run daily operations',
    'Manage menu & inventory',
    'Oversee POS and kitchen',
    'View and update orders',
  ],
  server: [
    'Take customer orders on POS',
    'Track table orders',
    'Update order status',
  ],
  chef: [
    'View kitchen display',
    'Mark dishes preparing / ready',
    'Check ingredient stock',
  ],
  cashier: [
    'Process payments on POS',
    'Complete checkout',
    'View order history',
  ],
};
