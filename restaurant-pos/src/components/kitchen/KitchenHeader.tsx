import { RefreshCw } from 'lucide-react';
import { ORDER_STATUSES } from '@/utils/constants';
import type { FulfillmentStatus } from '@/utils/orders';

interface KitchenHeaderProps {
  activeFilter: string;
  onFilterChange: (filter: string) => void;
  onRefresh: () => void;
  orderCount: number;
  statusCounts: Record<FulfillmentStatus, number>;
}

export function KitchenHeader({
  activeFilter,
  onFilterChange,
  onRefresh,
  orderCount,
  statusCounts,
}: KitchenHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">
          Kitchen Display
        </h1>
        <p className="text-sm text-secondary-500">
          {orderCount} active order{orderCount !== 1 ? 's' : ''} · updates every 3 seconds
        </p>
        <div className="flex flex-wrap gap-3 mt-2 text-xs font-medium">
          <span className="text-yellow-600">Pending {statusCounts.pending}</span>
          <span className="text-blue-600">Preparing {statusCounts.preparing}</span>
          <span className="text-green-600">Ready {statusCounts.ready}</span>
          <span className="text-purple-600">Served {statusCounts.served}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex gap-1 bg-secondary-100 dark:bg-secondary-800 rounded-lg p-1">
          {['all', 'pending', 'preparing', 'ready', 'served'].map((filter) => {
            const status = ORDER_STATUSES.find((s) => s.value === filter);
            return (
              <button
                key={filter}
                onClick={() => onFilterChange(filter)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  activeFilter === filter
                    ? 'bg-white dark:bg-secondary-700 text-secondary-900 dark:text-secondary-100 shadow-sm'
                    : 'text-secondary-500 hover:text-secondary-700 dark:hover:text-secondary-300'
                }`}
              >
                {status?.label || filter}
              </button>
            );
          })}
        </div>

        <button
          onClick={onRefresh}
          className="p-2 rounded-lg text-secondary-500 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
          aria-label="Refresh"
        >
          <RefreshCw size={18} />
        </button>
      </div>
    </div>
  );
}
