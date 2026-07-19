import { useEffect } from 'react';
import { useOrderStore } from '@/store/orderStore';

const DEFAULT_INTERVAL_MS = 3000;

/** Keep the shared order store synchronized while an order-aware page is open. */
export function useLiveOrders(intervalMs = DEFAULT_INTERVAL_MS) {
  const fetchOrders = useOrderStore((state) => state.fetchOrders);

  useEffect(() => {
    void fetchOrders();

    const refresh = () => {
      if (document.visibilityState === 'visible') {
        void fetchOrders(true);
      }
    };

    const interval = window.setInterval(refresh, intervalMs);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [fetchOrders, intervalMs]);
}
