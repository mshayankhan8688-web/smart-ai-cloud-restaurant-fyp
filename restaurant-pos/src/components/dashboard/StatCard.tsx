import type { ReactNode } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { Card } from '@/components/ui/Card';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: ReactNode;
  iconBg?: string;
  format?: 'currency' | 'number' | 'string';
}

export function StatCard({ title, value, change, changeLabel = 'vs last week', icon, iconBg = 'bg-primary-100 dark:bg-primary-900/20' }: StatCardProps) {
  const isPositive = change !== undefined && change >= 0;

  return (
    <Card padding="md" className="hover:shadow-md transition-shadow duration-200">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-xs font-medium text-secondary-500 uppercase tracking-wider">
            {title}
          </p>
          <p className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">
            {value}
          </p>
          {change !== undefined && (
            <div className={`flex items-center gap-1 text-xs font-medium ${
              isPositive ? 'text-green-600' : 'text-red-600'
            }`}>
              {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              <span>{isPositive ? '+' : ''}{change}%</span>
              <span className="text-secondary-400 ml-1">{changeLabel}</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl ${iconBg}`}>
          {icon}
        </div>
      </div>
    </Card>
  );
}
