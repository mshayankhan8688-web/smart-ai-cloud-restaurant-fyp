import { Link } from 'react-router-dom';
import {
  ShoppingCart,
  CookingPot,
  ClipboardList,
  Package,
  UtensilsCrossed,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { Badge } from '@/components/ui/Badge';
import { useAuthStore } from '@/store/authStore';
import { useOrderStore } from '@/store/orderStore';
import { useLiveOrders } from '@/hooks/useLiveOrders';
import { getPanelLabel, getRoleLabel, staffRoleTasks, canAccessRoute, type UserRole } from '@/utils/roles';
import { formatCurrency } from '@/utils/formatters';
import { getFulfillmentStatus, getStatusCounts, getOrderMetrics, isToday } from '@/utils/orders';

const quickLinks: Record<
  UserRole,
  { to: string; label: string; icon: typeof ShoppingCart; description: string }[]
> = {
  admin: [],
  manager: [
    { to: '/pos', label: 'POS System', icon: ShoppingCart, description: 'Take & manage orders' },
    { to: '/kitchen', label: 'Kitchen', icon: CookingPot, description: 'Monitor food prep' },
    { to: '/manage-menu', label: 'Manage Menu', icon: UtensilsCrossed, description: 'Update dishes & prices' },
    { to: '/inventory', label: 'Inventory', icon: Package, description: 'Stock levels & restock' },
  ],
  server: [
    { to: '/pos', label: 'POS System', icon: ShoppingCart, description: 'Add items & place orders' },
    { to: '/orders', label: 'Orders', icon: ClipboardList, description: 'View active orders' },
  ],
  chef: [
    { to: '/kitchen', label: 'Kitchen Display', icon: CookingPot, description: 'Prepare & mark orders ready' },
    { to: '/inventory', label: 'Inventory', icon: Package, description: 'Check ingredients' },
    { to: '/orders', label: 'Orders', icon: ClipboardList, description: 'Order details' },
  ],
  cashier: [
    { to: '/pos', label: 'POS System', icon: ShoppingCart, description: 'Checkout & payments' },
    { to: '/orders', label: 'Orders', icon: ClipboardList, description: 'Payment history' },
  ],
};

export function StaffDashboard() {
  const user = useAuthStore((s) => s.user);
  const orders = useOrderStore((s) => s.orders);
  const isLoading = useOrderStore((s) => s.isLoading);
  useLiveOrders();

  const role = user?.role ?? 'server';
  const todayOrders = orders.filter((order) => isToday(order.createdAt));
  const statusCounts = getStatusCounts(todayOrders);
  const metrics = getOrderMetrics(todayOrders);
  const paidOrderCount = metrics.paidOrders;
  const todayRevenue = metrics.paidRevenue;

  const tasks = staffRoleTasks[role as Exclude<UserRole, 'admin'>] ?? [];
  const links = quickLinks[role].filter((l) => canAccessRoute(role, l.to));

  if (isLoading && orders.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-accent-600 to-accent-700 p-6 sm:p-8 text-white">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-accent-200 text-sm uppercase tracking-widest mb-1">
              {getPanelLabel(role)}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              Welcome, {user?.name?.split(' ')[0] ?? 'Staff'}
            </h1>
            <p className="text-white/80 mt-2 text-sm sm:text-base">
              {getRoleLabel(role)} · Your workspace for today&apos;s tasks
            </p>
          </div>
          <Badge variant="info" className="!bg-white/20 !text-white border-white/30">
            {getRoleLabel(role)}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card padding="md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600">
              <ClipboardList size={20} />
            </div>
            <div>
              <p className="text-xs text-secondary-500">Today&apos;s Orders</p>
              <p className="text-xl font-bold text-secondary-900 dark:text-secondary-100">
                {todayOrders.length}
              </p>
            </div>
          </div>
        </Card>
        {[
          {
            label: 'Pending',
            value: statusCounts.pending,
            color: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600',
          },
          {
            label: 'Preparing',
            value: statusCounts.preparing,
            color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600',
          },
          {
            label: 'Ready',
            value: statusCounts.ready,
            color: 'bg-green-100 dark:bg-green-900/30 text-green-600',
          },
          {
            label: 'Served',
            value: statusCounts.served,
            color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600',
          },
          {
            label: 'Cancelled',
            value: statusCounts.cancelled,
            color: 'bg-red-100 dark:bg-red-900/30 text-red-600',
          },
          {
            label: 'Paid Orders',
            value: paidOrderCount,
            color: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600',
          },
        ].map((stat) => (
          <Card key={stat.label} padding="md">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}`}>
                {stat.label === 'Served' ? <CheckCircle2 size={20} /> : <Clock size={20} />}
              </div>
              <div>
                <p className="text-xs text-secondary-500">{stat.label}</p>
                <p className="text-xl font-bold text-secondary-900 dark:text-secondary-100">
                  {stat.value}
                </p>
              </div>
            </div>
          </Card>
        ))}
        <Card padding="md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <p className="text-xs text-secondary-500">Today&apos;s Sales</p>
              <p className="text-lg font-bold text-secondary-900 dark:text-secondary-100">
                {formatCurrency(todayRevenue)}
              </p>
            </div>
          </div>
        </Card>
        <Card padding="md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600">
              <ClipboardList size={20} />
            </div>
            <div>
              <p className="text-xs text-secondary-500">Avg Order Value</p>
              <p className="text-lg font-bold text-secondary-900 dark:text-secondary-100">
                {formatCurrency(metrics.avgOrderValue)}
              </p>
            </div>
          </div>
        </Card>
        <Card padding="md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600">
              <Package size={20} />
            </div>
            <div>
              <p className="text-xs text-secondary-500">Items Sold</p>
              <p className="text-xl font-bold text-secondary-900 dark:text-secondary-100">
                {metrics.itemsSold}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card padding="md">
          <h2 className="font-semibold text-secondary-900 dark:text-secondary-100 mb-4">
            Your Responsibilities
          </h2>
          <ul className="space-y-3">
            {tasks.map((task) => (
              <li
                key={task}
                className="flex items-start gap-3 text-sm text-secondary-600 dark:text-secondary-400"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-accent-500 mt-2 shrink-0" />
                {task}
              </li>
            ))}
          </ul>
        </Card>

        <Card padding="md">
          <h2 className="font-semibold text-secondary-900 dark:text-secondary-100 mb-4">
            Quick Actions
          </h2>
          <div className="grid gap-3">
            {links.map(({ to, label, icon: Icon, description }) => (
              <Link
                key={to}
                to={to}
                className="flex items-center gap-4 p-4 rounded-xl border border-secondary-200 dark:border-secondary-700 hover:border-primary-300 hover:bg-primary-50/50 dark:hover:bg-primary-900/10 transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 shrink-0">
                  <Icon size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-secondary-900 dark:text-secondary-100">{label}</p>
                  <p className="text-xs text-secondary-500">{description}</p>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      {todayOrders.length > 0 && (
        <Card padding="md">
          <h2 className="font-semibold text-secondary-900 dark:text-secondary-100 mb-4">
            Recent Orders Today
          </h2>
          <div className="space-y-2">
            {todayOrders.slice(0, 5).map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between py-2 border-b border-secondary-100 dark:border-secondary-800 last:border-0"
              >
                <div>
                  <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">
                    Order #{order.id.slice(-6)} · Table {order.tableNumber ?? '—'}
                  </p>
                  <p className="text-xs text-secondary-500 capitalize">
                    {getFulfillmentStatus(order)}
                  </p>
                </div>
                <span className="text-sm font-semibold text-primary-600">
                  {formatCurrency(order.total)}
                </span>
              </div>
            ))}
          </div>
          <Link to="/orders" className="inline-block mt-4">
            <Button variant="outline" size="sm">View All Orders</Button>
          </Link>
        </Card>
      )}
    </div>
  );
}
