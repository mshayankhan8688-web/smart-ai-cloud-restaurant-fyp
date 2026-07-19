import { useState, useEffect } from 'react';
import {
  BarChart3, TrendingUp, DollarSign, ShoppingBag,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { formatCurrency } from '@/utils/formatters';
import { analyticsApi } from '@/api';
import type { SalesData } from '@/types';
import { SalesForecastPanel } from '@/components/reports/SalesForecastPanel';
import { WasteRevenueAnalysisPanel } from '@/components/reports/WasteRevenueAnalysisPanel';
import { SentimentAnalysisPanel } from '@/components/reports/SentimentAnalysisPanel';

const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f43f5e'];

export function Reports() {
  const [period, setPeriod] = useState<'week' | 'month'>('week');
  const [salesData, setSalesData] = useState<SalesData[]>([]);
  const [revenueByCategory, setRevenueByCategory] = useState<{ name: string; value: number }[]>([]);
  const [topSellingItems, setTopSellingItems] = useState<{ name: string; quantity: number; revenue: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [summary, categories, topItems] = await Promise.all([
          analyticsApi.getReportsSummary(period),
          analyticsApi.getRevenueByCategory(),
          analyticsApi.getTopSellingItems(8),
        ]);
        setSalesData(summary.salesData);
        setRevenueByCategory(categories);
        setTopSellingItems(topItems);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [period]);

  const totalRevenue = salesData.reduce((s, d) => s + d.revenue, 0);
  const totalOrders = salesData.reduce((s, d) => s + d.orders, 0);
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Reports</h1>
          <p className="text-sm text-secondary-500 mt-1">Business insights and analytics</p>
        </div>
        <div className="flex gap-1 bg-secondary-100 dark:bg-secondary-800 rounded-lg p-1">
          <button
            onClick={() => setPeriod('week')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              period === 'week' ? 'bg-white dark:bg-secondary-700 shadow-sm' : 'text-secondary-500'
            }`}
          >
            This Week
          </button>
          <button
            onClick={() => setPeriod('month')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              period === 'month' ? 'bg-white dark:bg-secondary-700 shadow-sm' : 'text-secondary-500'
            }`}
          >
            This Month
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card padding="md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
              <DollarSign size={20} className="text-green-600" />
            </div>
            <div>
              <p className="text-xs text-secondary-400">Total Revenue</p>
              <p className="text-xl font-bold text-secondary-900 dark:text-secondary-100">
                {formatCurrency(totalRevenue)}
              </p>
            </div>
          </div>
        </Card>
        <Card padding="md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
              <ShoppingBag size={20} className="text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-secondary-400">Total Orders</p>
              <p className="text-xl font-bold text-secondary-900 dark:text-secondary-100">{totalOrders}</p>
            </div>
          </div>
        </Card>
        <Card padding="md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center">
              <TrendingUp size={20} className="text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-secondary-400">Avg Order Value</p>
              <p className="text-xl font-bold text-secondary-900 dark:text-secondary-100">
                {formatCurrency(avgOrderValue)}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <WasteRevenueAnalysisPanel period={period} />

      <SentimentAnalysisPanel period={period} />

      <SalesForecastPanel />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card padding="md">
          <h3 className="font-semibold text-secondary-900 dark:text-secondary-100 mb-4 flex items-center gap-2">
            <BarChart3 size={18} />
            Sales Overview
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.split(',')[0]} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                <Bar dataKey="revenue" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card padding="md">
          <h3 className="font-semibold text-secondary-900 dark:text-secondary-100 mb-4">
            Revenue by Category
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={revenueByCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                  {revenueByCategory.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card padding="md">
        <h3 className="font-semibold text-secondary-900 dark:text-secondary-100 mb-4">Top Selling Items</h3>
        <div className="space-y-3">
          {topSellingItems.map((item, i) => (
            <div key={item.name} className="flex items-center justify-between text-sm">
              <span className="text-secondary-600 dark:text-secondary-400">
                {i + 1}. {item.name}
              </span>
              <span className="font-medium text-secondary-900 dark:text-secondary-100">
                {item.quantity} sold · {formatCurrency(item.revenue)}
              </span>
            </div>
          ))}
        </div>
        <Button variant="outline" className="mt-4">Export Report</Button>
      </Card>
    </div>
  );
}
