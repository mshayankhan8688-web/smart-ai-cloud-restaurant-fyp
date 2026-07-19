import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { analyticsApi } from '@/api';
import { formatCurrency } from '@/utils/formatters';

const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f43f5e'];

export function RevenueDistribution() {
  const [revenueByCategory, setRevenueByCategory] = useState<{ name: string; value: number; color?: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi.getRevenueByCategory().then(setRevenueByCategory).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Card padding="md" className="h-full">
        <div className="flex items-center justify-center h-64">
          <Spinner />
        </div>
      </Card>
    );
  }

  return (
    <Card padding="md" className="h-full">
      <h3 className="font-semibold text-secondary-900 dark:text-secondary-100 mb-4">
        Revenue Distribution
      </h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={revenueByCategory}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={80}
              paddingAngle={2}
              dataKey="value"
            >
              {revenueByCategory.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => formatCurrency(Number(value))} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="space-y-2 mt-2">
        {revenueByCategory.slice(0, 6).map((item, index) => (
          <div key={item.name} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index] }} />
              <span className="text-secondary-600 dark:text-secondary-400">{item.name}</span>
            </div>
            <span className="text-secondary-900 dark:text-secondary-100 font-medium">
              {formatCurrency(item.value)}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}
