import { useEffect, useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar,
} from 'recharts';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { analyticsApi } from '@/api';
import { formatCurrency } from '@/utils/formatters';
import type { SalesData } from '@/types';

type Period = '7days' | '30days';
type ChartType = 'revenue' | 'orders' | 'hourly';

export function SalesChart() {
  const [period, setPeriod] = useState<Period>('7days');
  const [chartType, setChartType] = useState<ChartType>('revenue');
  const [salesData, setSalesData] = useState<SalesData[]>([]);
  const [ordersByHour, setOrdersByHour] = useState<{ hour: string; orders: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [sales, hourly] = await Promise.all([
          analyticsApi.getSales(period),
          analyticsApi.getOrdersByHour(),
        ]);
        setSalesData(sales);
        setOrdersByHour(hourly);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [period]);

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) => {
    if (active && payload?.length) {
      return (
        <div className="bg-white dark:bg-secondary-800 p-3 rounded-xl shadow-lg border border-secondary-200 dark:border-secondary-700">
          <p className="text-xs text-secondary-400 mb-1">{label}</p>
          <p className="text-sm font-semibold text-secondary-900 dark:text-secondary-100">
            {chartType === 'revenue' ? formatCurrency(payload[0].value) : `${payload[0].value} orders`}
          </p>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <Card padding="md">
        <div className="flex items-center justify-center h-72">
          <Spinner />
        </div>
      </Card>
    );
  }

  return (
    <Card padding="md">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <h3 className="font-semibold text-secondary-900 dark:text-secondary-100">
          {chartType === 'revenue' ? 'Revenue' : chartType === 'orders' ? 'Orders' : 'Hourly Orders'}
        </h3>
        <div className="flex gap-2">
          <div className="flex gap-1 bg-secondary-100 dark:bg-secondary-800 rounded-lg p-1">
            {(['revenue', 'orders', 'hourly'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setChartType(type)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  chartType === type ? 'bg-white dark:bg-secondary-700 shadow-sm text-primary-600' : 'text-secondary-500'
                }`}
              >
                {type === 'revenue' ? 'Revenue' : type === 'orders' ? 'Orders' : 'Hourly'}
              </button>
            ))}
          </div>
          {chartType !== 'hourly' && (
            <div className="flex gap-1 bg-secondary-100 dark:bg-secondary-800 rounded-lg p-1">
              {(['7days', '30days'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    period === p ? 'bg-white dark:bg-secondary-700 shadow-sm' : 'text-secondary-500'
                  }`}
                >
                  {p === '7days' ? '7D' : '30D'}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'hourly' ? (
            <BarChart data={ordersByHour}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="hour" tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="orders" fill="#ef4444" radius={[6, 6, 0, 0]} />
            </BarChart>
          ) : (
            <AreaChart data={salesData}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="#94a3b8" tickFormatter={(v) => v.split(',')[0]} />
              <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" tickFormatter={(v) => chartType === 'revenue' ? `$${v}` : v} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey={chartType === 'revenue' ? 'revenue' : 'orders'}
                stroke="#ef4444"
                fillOpacity={1}
                fill="url(#colorValue)"
                strokeWidth={2}
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
