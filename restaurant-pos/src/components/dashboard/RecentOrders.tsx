import { useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, User } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, formatRelativeTime } from '@/utils/formatters';
import type { Order } from '@/types';
import { getFulfillmentStatus } from '@/utils/orders';

interface RecentOrdersProps {
  orders: Order[];
}

const statusVariants: Record<string, 'warning' | 'info' | 'success' | 'purple' | 'danger'> = {
  pending: 'warning',
  preparing: 'info',
  ready: 'success',
  served: 'purple',
  paid: 'success',
  cancelled: 'danger',
};

export function RecentOrders({ orders }: RecentOrdersProps) {
  const navigate = useNavigate();

  return (
    <Card padding="md">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-secondary-900 dark:text-secondary-100">
          Recent Orders
        </h3>
        <button
          onClick={() => navigate('/orders')}
          className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1"
        >
          View all <ArrowRight size={12} />
        </button>
      </div>

      <div className="space-y-3">
        {orders.slice(0, 5).map((order) => {
          const status = getFulfillmentStatus(order);
          return (
            <div
              key={order.id}
              onClick={() => navigate('/orders')}
              className="flex items-center justify-between p-3 rounded-xl bg-secondary-50 dark:bg-secondary-900/50 hover:bg-secondary-100 dark:hover:bg-secondary-800 cursor-pointer transition-colors"
            >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center shrink-0">
                <span className="text-sm font-bold text-primary-600">
                  {order.tableNumber || '🥡'}
                </span>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100 truncate">
                    {order.orderType === 'takeaway' ? 'Takeaway' :
                     order.orderType === 'delivery' ? 'Delivery' :
                     `Table ${order.tableNumber}`}
                  </p>
                  <Badge variant={statusVariants[status] || 'default'} size="sm">
                    {status}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 text-xs text-secondary-400 mt-0.5">
                  <span className="flex items-center gap-1">
                    <User size={10} />
                    {order.serverName}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={10} />
                    {formatRelativeTime(order.createdAt)}
                  </span>
                </div>
              </div>
            </div>
            <span className="text-sm font-semibold text-secondary-900 dark:text-secondary-100 shrink-0 ml-2">
              {formatCurrency(order.total)}
            </span>
            </div>
          );
        })}

        {orders.length === 0 && (
          <div className="text-center py-8 text-secondary-400">
            <p className="text-sm">No orders today</p>
          </div>
        )}
      </div>
    </Card>
  );
}
