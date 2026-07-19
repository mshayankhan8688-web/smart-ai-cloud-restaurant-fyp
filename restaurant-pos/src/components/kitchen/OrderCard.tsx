import { Clock, User, Timer, AlertCircle } from 'lucide-react';
import type { Order, OrderItem } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { formatRelativeTime, formatCurrency } from '@/utils/formatters';
import { useOrderStore } from '@/store/orderStore';
import { getFulfillmentStatus } from '@/utils/orders';

interface OrderCardProps {
  order: Order;
}

const itemStatusColors: Record<string, string> = {
  pending: 'bg-yellow-100 dark:bg-yellow-900/20 border-l-4 border-l-yellow-500',
  preparing: 'bg-blue-100 dark:bg-blue-900/20 border-l-4 border-l-blue-500',
  ready: 'bg-green-100 dark:bg-green-900/20 border-l-4 border-l-green-500',
  served: 'bg-purple-100 dark:bg-purple-900/20 border-l-4 border-l-purple-500',
  cancelled: 'bg-red-100 dark:bg-red-900/20 border-l-4 border-l-red-500',
};

export function OrderCard({ order }: OrderCardProps) {
  const updateItemStatus = useOrderStore((s) => s.updateItemStatus);
  const fulfillmentStatus = getFulfillmentStatus(order);

  const orderStatusColor =
    fulfillmentStatus === 'pending' ? 'warning' :
    fulfillmentStatus === 'preparing' ? 'info' :
    fulfillmentStatus === 'ready' ? 'success' :
    fulfillmentStatus === 'served' ? 'purple' : 'danger';

  const getNextStatus = (current: OrderItem['status']): OrderItem['status'] | null => {
    switch (current) {
      case 'pending': return 'preparing';
      case 'preparing': return 'ready';
      case 'ready': return 'served';
      default: return null;
    }
  };

  const getNextStatusColor = (current: OrderItem['status']): string => {
    switch (current) {
      case 'pending': return 'bg-blue-500 hover:bg-blue-600';
      case 'preparing': return 'bg-green-500 hover:bg-green-600';
      case 'ready': return 'bg-purple-500 hover:bg-purple-600';
      default: return '';
    }
  };

  const displayItems =
    fulfillmentStatus === 'served'
      ? order.items.filter((item) => item.status !== 'cancelled')
      : order.items.filter((item) => item.status !== 'served' && item.status !== 'cancelled');

  return (
    <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 overflow-hidden animate-scale-in">
      <div className="p-4 border-b border-secondary-100 dark:border-secondary-700">
        <div className="flex items-start justify-between mb-2">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-secondary-900 dark:text-secondary-100">
                {order.orderType === 'takeaway' ? '🥡 Takeaway' :
                 order.orderType === 'delivery' ? '🚚 Delivery' :
                 `Table ${order.tableNumber}`}
              </h3>
              <Badge variant={orderStatusColor} size="sm">
                {fulfillmentStatus}
              </Badge>
            </div>
            <p className="text-xs text-secondary-400 mt-0.5">{order.id}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold text-secondary-900 dark:text-secondary-100">
              {formatCurrency(order.total)}
            </p>
            <p className="text-xs text-secondary-400 flex items-center gap-1 justify-end mt-0.5">
              <Timer size={10} />
              {formatRelativeTime(order.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-secondary-400">
          <User size={12} />
          <span>{order.serverName}</span>
          <span className="mx-1">·</span>
          <span>{order.customerCount} guests</span>
          {order.notes && (
            <>
              <span className="mx-1">·</span>
              <span className="text-yellow-500 flex items-center gap-1">
                <AlertCircle size={10} />
                {order.notes}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="p-4 space-y-2">
        {displayItems.map((item) => (
          <div
            key={item.id}
            className={`p-3 rounded-lg transition-colors ${itemStatusColors[item.status] || ''}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-secondary-900 dark:text-secondary-100">
                    {item.quantity}x
                  </span>
                  <span className="text-sm font-medium text-secondary-900 dark:text-secondary-100 truncate">
                    {item.name}
                  </span>
                </div>
                {item.notes && (
                  <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-0.5">
                    Note: {item.notes}
                  </p>
                )}
              </div>
              <Badge variant={
                item.status === 'pending' ? 'warning' :
                item.status === 'preparing' ? 'info' :
                item.status === 'ready' ? 'success' : 'default'
              } size="sm">
                {item.status}
              </Badge>
            </div>

            {getNextStatus(item.status) && (
              <button
                onClick={() => void updateItemStatus(order.id, item.id, getNextStatus(item.status)!)}
                className={`mt-2 w-full py-1.5 rounded-lg text-xs font-medium text-white transition-colors ${getNextStatusColor(item.status)}`}
              >
                Mark as {getNextStatus(item.status)}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
