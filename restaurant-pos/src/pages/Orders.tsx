import { useState, useMemo } from 'react';
import { Search, Download } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useOrderStore } from '@/store/orderStore';
import { formatCurrency, formatDateTime } from '@/utils/formatters';
import { ORDER_STATUSES } from '@/utils/constants';
import { exportToCSV } from '@/utils/export';
import type { Order } from '@/types';
import { useLiveOrders } from '@/hooks/useLiveOrders';
import { getFulfillmentStatus, getStatusCounts, isToday } from '@/utils/orders';

const paymentBadge: Record<string, 'success' | 'warning' | 'danger'> = {
  paid: 'success',
  unpaid: 'warning',
  refunded: 'danger',
};

export function Orders() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortField, setSortField] = useState<string>('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const orders = useOrderStore((s) => s.orders);
  useLiveOrders();
  const todayOrders = orders.filter((order) => isToday(order.createdAt));
  const statusCounts = getStatusCounts(todayOrders);
  const paidOrderCount = todayOrders.filter((order) => order.paymentStatus === 'paid').length;

  const filteredOrders = useMemo(() => {
    let result = [...orders];

    if (statusFilter !== 'all') {
      result =
        statusFilter === 'paid'
          ? result.filter((o) => o.paymentStatus === 'paid')
          : result.filter((o) => getFulfillmentStatus(o) === statusFilter);
    }
    if (typeFilter !== 'all') {
      result = result.filter((o) => o.orderType === typeFilter);
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (o) =>
          o.id.toLowerCase().includes(q) ||
          o.serverName.toLowerCase().includes(q) ||
          (o.customerName || '').toLowerCase().includes(q)
      );
    }

    result.sort((a, b) => {
      const aVal = (a as any)[sortField];
      const bVal = (b as any)[sortField];
      if (typeof aVal === 'string') {
        return sortDir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
    });

    return result;
  }, [orders, search, statusFilter, typeFilter, sortField, sortDir]);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Orders</h1>
          <p className="text-sm text-secondary-500 mt-1">
            {orders.length} total · {todayOrders.length} today · updates every 3 seconds
          </p>
          <div className="flex flex-wrap gap-3 mt-2 text-xs font-medium">
            <span className="text-yellow-600">Pending {statusCounts.pending}</span>
            <span className="text-blue-600">Preparing {statusCounts.preparing}</span>
            <span className="text-green-600">Ready {statusCounts.ready}</span>
            <span className="text-purple-600">Served {statusCounts.served}</span>
            <span className="text-red-600">Cancelled {statusCounts.cancelled}</span>
            <span className="text-emerald-600">Paid {paidOrderCount}</span>
          </div>
        </div>
        <Button
          variant="outline"
          icon={<Download size={16} />}
          onClick={() => exportToCSV(filteredOrders.map(o => ({
            ID: o.id, Table: o.tableNumber, Total: o.total, Status: getFulfillmentStatus(o),
            Payment: o.paymentStatus, Server: o.serverName, Date: o.createdAt,
          })), 'orders-export')}
        >
          Export CSV
        </Button>
      </div>

      <Card padding="md">
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search orders..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-800 text-sm text-secondary-900 dark:text-secondary-100 placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-800 text-sm text-secondary-900 dark:text-secondary-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">All Status</option>
            {ORDER_STATUSES.filter((s) => s.value !== 'all').map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-800 text-sm text-secondary-900 dark:text-secondary-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">All Types</option>
            <option value="dine-in">Dine In</option>
            <option value="takeaway">Takeaway</option>
            <option value="delivery">Delivery</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-secondary-200 dark:divide-secondary-700">
            <thead className="bg-secondary-50 dark:bg-secondary-800/50">
              <tr>
                {[
                  { key: 'id', label: 'Order ID' },
                  { key: 'tableNumber', label: 'Table' },
                  { key: 'total', label: 'Total' },
                  { key: 'status', label: 'Status' },
                  { key: 'paymentStatus', label: 'Payment' },
                  { key: 'orderType', label: 'Type' },
                  { key: 'serverName', label: 'Server' },
                  { key: 'createdAt', label: 'Date' },
                ].map((col) => (
                  <th
                    key={col.key}
                    onClick={() => handleSort(col.key)}
                    className="px-4 py-3 text-left text-xs font-semibold text-secondary-500 uppercase tracking-wider cursor-pointer hover:text-secondary-700 select-none"
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100 dark:divide-secondary-700/50">
              {filteredOrders.map((order) => (
                <tr
                  key={order.id}
                  onClick={() => setSelectedOrder(order)}
                  className="hover:bg-secondary-50 dark:hover:bg-secondary-700/50 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3 text-sm font-medium text-secondary-900 dark:text-secondary-100">
                    {order.id}
                  </td>
                  <td className="px-4 py-3 text-sm text-secondary-600 dark:text-secondary-400">
                    {order.tableNumber || '—'}
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold text-secondary-900 dark:text-secondary-100">
                    {formatCurrency(order.total)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={
                      getFulfillmentStatus(order) === 'served' ? 'purple' :
                      getFulfillmentStatus(order) === 'cancelled' ? 'danger' :
                      getFulfillmentStatus(order) === 'ready' ? 'success' :
                      getFulfillmentStatus(order) === 'preparing' ? 'info' : 'warning'
                    } size="sm">
                      {getFulfillmentStatus(order)}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={paymentBadge[order.paymentStatus]} size="sm" dot>
                      {order.paymentStatus}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-sm capitalize text-secondary-600 dark:text-secondary-400">
                    {order.orderType === 'dine-in' ? 'Dine In' : order.orderType}
                  </td>
                  <td className="px-4 py-3 text-sm text-secondary-600 dark:text-secondary-400">
                    {order.serverName}
                  </td>
                  <td className="px-4 py-3 text-sm text-secondary-500">
                    {formatDateTime(order.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredOrders.length === 0 && (
            <div className="text-center py-12 text-secondary-400">
              <p className="text-sm">No orders found</p>
            </div>
          )}
        </div>
      </Card>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSelectedOrder(null)} />
          <div className="relative w-full max-w-lg bg-white dark:bg-secondary-800 rounded-2xl shadow-2xl animate-scale-in max-h-[80vh] overflow-y-auto">
            <div className="p-6 border-b border-secondary-200 dark:border-secondary-700">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100">
                    {selectedOrder.id}
                  </h2>
                  <p className="text-sm text-secondary-400">
                    {formatDateTime(selectedOrder.createdAt)}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-1 rounded-lg text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-700"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-secondary-400">Table</p>
                  <p className="text-sm font-medium">{selectedOrder.tableNumber || 'Takeaway/Delivery'}</p>
                </div>
                <div>
                  <p className="text-xs text-secondary-400">Server</p>
                  <p className="text-sm font-medium">{selectedOrder.serverName}</p>
                </div>
                <div>
                  <p className="text-xs text-secondary-400">Type</p>
                  <p className="text-sm font-medium capitalize">{selectedOrder.orderType}</p>
                </div>
                <div>
                  <p className="text-xs text-secondary-400">Guests</p>
                  <p className="text-sm font-medium">{selectedOrder.customerCount}</p>
                </div>
              </div>

              <div>
                <p className="text-xs text-secondary-400 mb-2">Items</p>
                <div className="space-y-2">
                  {selectedOrder.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between py-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-secondary-400">{item.quantity}x</span>
                        <span className="text-sm text-secondary-900 dark:text-secondary-100">{item.name}</span>
                      </div>
                      <span className="text-sm font-medium">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-secondary-200 dark:border-secondary-700 pt-3 space-y-1">
                <div className="flex justify-between text-sm text-secondary-500">
                  <span>Subtotal</span>
                  <span>{formatCurrency(selectedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm text-secondary-500">
                  <span>Tax</span>
                  <span>{formatCurrency(selectedOrder.tax)}</span>
                </div>
                <div className="flex justify-between text-sm text-secondary-500">
                  <span>Service Charge</span>
                  <span>{formatCurrency(selectedOrder.serviceCharge)}</span>
                </div>
                {selectedOrder.discount && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Discount</span>
                    <span>-{formatCurrency(selectedOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold text-secondary-900 dark:text-secondary-100 pt-2 border-t border-secondary-200 dark:border-secondary-700">
                  <span>Total</span>
                  <span className="text-primary-600">{formatCurrency(selectedOrder.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
