import { useEffect, useState } from 'react';
import {
  DollarSign,
  ClipboardList,
  Table2,
  Users,
  Clock,
  CheckCircle2,
  ShoppingBag,
  Utensils,
  Truck,
  Package,
} from 'lucide-react';
import { StatCard } from '@/components/dashboard/StatCard';
import { SalesChart } from '@/components/dashboard/SalesChart';
import { RecentOrders } from '@/components/dashboard/RecentOrders';
import { RevenueDistribution } from '@/components/dashboard/RevenueDistribution';
import { TopSellingItems } from '@/components/dashboard/TopSellingItems';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { useOrderStore } from '@/store/orderStore';
import { analyticsApi } from '@/api';
import { formatCurrency } from '@/utils/formatters';
import type { DashboardStats } from '@/types';
import { useLiveOrders } from '@/hooks/useLiveOrders';
import {
  getStatusCounts,
  getOrderMetrics,
  isToday,
  isYesterday,
  percentChange,
} from '@/utils/orders';

export function Dashboard() {
  const orders = useOrderStore((s) => s.orders);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  useLiveOrders();

  useEffect(() => {
    async function load(initial = false) {
      if (initial) setLoading(true);
      try {
        const dashboard = await analyticsApi.getDashboard();
        setStats(dashboard);
      } finally {
        if (initial) setLoading(false);
      }
    }
    void load(true);
    const interval = window.setInterval(() => void load(), 5000);
    return () => window.clearInterval(interval);
  }, []);

  const todayOrders = orders.filter((order) => isToday(order.createdAt));
  const yesterdayOrders = orders.filter((order) => isYesterday(order.createdAt));
  const statusCounts = getStatusCounts(todayOrders);
  const metrics = getOrderMetrics(todayOrders);
  const paidOrderCount = metrics.paidOrders;
  const liveRevenue = metrics.paidRevenue;
  const ordersChange = percentChange(todayOrders.length, yesterdayOrders.length);
  const revenueChange = percentChange(
    liveRevenue,
    yesterdayOrders
      .filter((o) => o.paymentStatus === 'paid' || o.status === 'paid')
      .reduce((sum, o) => sum + o.total, 0)
  );

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-secondary-900 dark:text-secondary-100">Admin Dashboard</h1>
        <p className="text-sm text-secondary-500 mt-1">
          Full business overview — revenue, staff, orders & analytics.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Today's Revenue"
          value={formatCurrency(liveRevenue)}
          change={revenueChange}
          changeLabel="vs yesterday"
          icon={<DollarSign size={20} className="text-green-600" />}
          iconBg="bg-green-100 dark:bg-green-900/20"
        />
        <StatCard
          title="Today's Orders"
          value={todayOrders.length}
          change={ordersChange}
          changeLabel="vs yesterday"
          icon={<ClipboardList size={20} className="text-blue-600" />}
          iconBg="bg-blue-100 dark:bg-blue-900/20"
        />
        <StatCard
          title="Active Tables"
          value={`${stats.activeTables}/${stats.totalTables}`}
          change={stats.tablesChange}
          icon={<Table2 size={20} className="text-primary-600" />}
          iconBg="bg-primary-100 dark:bg-primary-900/20"
        />
        <StatCard
          title="Staff Active"
          value={stats.activeStaff}
          change={stats.staffChange}
          icon={<Users size={20} className="text-purple-600" />}
          iconBg="bg-purple-100 dark:bg-purple-900/20"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-secondary-900 dark:text-secondary-100">
            Live order status
          </h2>
          <span className="text-xs text-secondary-500">Updates every 3 seconds</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
          {[
            { title: 'Pending', value: statusCounts.pending, color: 'text-yellow-600', bg: 'bg-yellow-100 dark:bg-yellow-900/20' },
            { title: 'Preparing', value: statusCounts.preparing, color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/20' },
            { title: 'Ready', value: statusCounts.ready, color: 'text-green-600', bg: 'bg-green-100 dark:bg-green-900/20' },
            { title: 'Served', value: statusCounts.served, color: 'text-purple-600', bg: 'bg-purple-100 dark:bg-purple-900/20' },
            { title: 'Cancelled', value: statusCounts.cancelled, color: 'text-red-600', bg: 'bg-red-100 dark:bg-red-900/20' },
            { title: 'Paid Orders', value: paidOrderCount, color: 'text-emerald-600', bg: 'bg-emerald-100 dark:bg-emerald-900/20' },
          ].map((item) => (
            <StatCard
              key={item.title}
              title={item.title}
              value={item.value}
              icon={
                item.title === 'Served'
                  ? <CheckCircle2 size={20} className={item.color} />
                  : <Clock size={20} className={item.color} />
              }
              iconBg={item.bg}
            />
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-secondary-900 dark:text-secondary-100">
            Order insights (today)
          </h2>
          <span className="text-xs text-secondary-500">Live from active orders</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
          <Card padding="md">
            <p className="text-xs font-medium text-secondary-500 uppercase tracking-wider">Avg Order Value</p>
            <p className="mt-2 text-2xl font-bold text-secondary-900 dark:text-secondary-100">
              {formatCurrency(metrics.avgOrderValue)}
            </p>
          </Card>
          <Card padding="md">
            <p className="text-xs font-medium text-secondary-500 uppercase tracking-wider">Items Sold</p>
            <p className="mt-2 flex items-center gap-2 text-2xl font-bold text-secondary-900 dark:text-secondary-100">
              <Package size={18} className="text-primary-600" /> {metrics.itemsSold}
            </p>
          </Card>
          <Card padding="md">
            <p className="text-xs font-medium text-secondary-500 uppercase tracking-wider">Completion Rate</p>
            <p className="mt-2 text-2xl font-bold text-secondary-900 dark:text-secondary-100">
              {metrics.completionRate}%
            </p>
          </Card>
          <Card padding="md">
            <p className="text-xs font-medium text-secondary-500 uppercase tracking-wider">Dine-in</p>
            <p className="mt-2 flex items-center gap-2 text-2xl font-bold text-secondary-900 dark:text-secondary-100">
              <Utensils size={18} className="text-blue-600" /> {metrics.typeBreakdown.dineIn}
            </p>
          </Card>
          <Card padding="md">
            <p className="text-xs font-medium text-secondary-500 uppercase tracking-wider">Takeaway</p>
            <p className="mt-2 flex items-center gap-2 text-2xl font-bold text-secondary-900 dark:text-secondary-100">
              <ShoppingBag size={18} className="text-amber-600" /> {metrics.typeBreakdown.takeaway}
            </p>
          </Card>
          <Card padding="md">
            <p className="text-xs font-medium text-secondary-500 uppercase tracking-wider">Delivery</p>
            <p className="mt-2 flex items-center gap-2 text-2xl font-bold text-secondary-900 dark:text-secondary-100">
              <Truck size={18} className="text-purple-600" /> {metrics.typeBreakdown.delivery}
            </p>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SalesChart />
        </div>
        <div>
          <RevenueDistribution />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentOrders orders={todayOrders} />
        <TopSellingItems />
      </div>
    </div>
  );
}
