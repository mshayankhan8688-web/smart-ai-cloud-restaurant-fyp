import { useState } from 'react';
import { KitchenHeader } from '@/components/kitchen/KitchenHeader';
import { OrderCard } from '@/components/kitchen/OrderCard';
import { Spinner } from '@/components/ui/Spinner';
import { useOrderStore } from '@/store/orderStore';
import { useLiveOrders } from '@/hooks/useLiveOrders';
import { getFulfillmentStatus, getStatusCounts, isToday } from '@/utils/orders';

export function Kitchen() {
  const [activeFilter, setActiveFilter] = useState('all');
  const orders = useOrderStore((s) => s.orders);
  const isLoading = useOrderStore((s) => s.isLoading);
  const fetchOrders = useOrderStore((s) => s.fetchOrders);
  useLiveOrders();

  const todayOrders = orders.filter(
    (order) => isToday(order.createdAt) && getFulfillmentStatus(order) !== 'cancelled'
  );
  const statusCounts = getStatusCounts(todayOrders);
  const activeOrderCount =
    statusCounts.pending + statusCounts.preparing + statusCounts.ready;

  const filteredOrders =
    activeFilter === 'all'
      ? todayOrders
      : todayOrders.filter((order) => getFulfillmentStatus(order) === activeFilter);

  const sortedOrders = [...filteredOrders].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  if (isLoading && orders.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <KitchenHeader
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        onRefresh={() => fetchOrders(true)}
        orderCount={activeOrderCount}
        statusCounts={statusCounts}
      />

      {sortedOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-secondary-400">
          <div className="w-20 h-20 rounded-full bg-secondary-100 dark:bg-secondary-800 flex items-center justify-center mb-4">
            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <p className="text-lg font-medium mb-1">No active orders</p>
          <p className="text-sm">Orders will appear here when placed from POS</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {sortedOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
