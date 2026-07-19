import { useEffect, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { analyticsApi } from '@/api';

export function TopSellingItems() {
  const [topSellingItems, setTopSellingItems] = useState<{ name: string; quantity: number; revenue: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi.getTopSellingItems(8).then(setTopSellingItems).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Card padding="md">
        <div className="flex items-center justify-center h-48">
          <Spinner />
        </div>
      </Card>
    );
  }

  const maxQuantity = Math.max(...topSellingItems.map((i) => i.quantity), 1);

  return (
    <Card padding="md">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-secondary-900 dark:text-secondary-100">
          Top Selling Items
        </h3>
        <TrendingUp size={16} className="text-primary-600" />
      </div>
      <div className="space-y-4">
        {topSellingItems.map((item, index) => (
          <div key={item.name}>
            <div className="flex items-center justify-between text-sm mb-1">
              <div className="flex items-center gap-2 min-w-0">
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                  index === 0 ? 'bg-yellow-500' :
                  index === 1 ? 'bg-secondary-400' :
                  index === 2 ? 'bg-orange-700' :
                  'bg-secondary-300 dark:bg-secondary-600'
                }`}>
                  {index + 1}
                </span>
                <span className="text-secondary-900 dark:text-secondary-100 truncate font-medium">
                  {item.name}
                </span>
              </div>
              <span className="text-secondary-500 text-xs ml-2 shrink-0">
                {item.quantity} sold
              </span>
            </div>
            <div className="w-full bg-secondary-100 dark:bg-secondary-700 rounded-full h-2 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary-500 to-primary-600 transition-all duration-500"
                style={{ width: `${(item.quantity / maxQuantity) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
