import { create } from 'zustand';
import type { Order, OrderItem } from '@/types';
import { ordersApi } from '@/api';

interface OrderState {
  orders: Order[];
  isLoading: boolean;
  error: string | null;

  fetchOrders: (silent?: boolean) => Promise<void>;
  setOrders: (orders: Order[]) => void;
  addOrder: (order: Order) => void;
  createOrder: (order: Omit<Order, 'id'> & { id?: string }) => Promise<Order>;
  updateOrder: (id: string, updates: Partial<Order>) => void;
  updateItemStatus: (orderId: string, itemId: string, status: OrderItem['status']) => Promise<void>;
  cancelOrder: (id: string) => Promise<void>;
  completeOrder: (id: string, paymentMethod: Order['paymentMethod']) => Promise<void>;
  getOrderById: (id: string) => Order | undefined;
  getOrdersByStatus: (status: Order['status'] | 'all') => Order[];
  getOrdersByServer: (serverId: string) => Order[];
  getOrdersByTable: (tableNumber: number) => Order[];
  getTodayOrders: () => Order[];
}

export const useOrderStore = create<OrderState>()((set, get) => ({
  orders: [],
  isLoading: false,
  error: null,

  fetchOrders: async (silent = false) => {
    if (!silent) set({ isLoading: true, error: null });
    try {
      const orders = await ordersApi.getAll();
      set({ orders, isLoading: false });
    } catch (err) {
      set((state) => ({
        isLoading: false,
        error: err instanceof Error ? err.message : 'Failed to load orders',
        orders: silent ? state.orders : [],
      }));
    }
  },

  setOrders: (orders) => set({ orders }),

  addOrder: (order) => {
    set((state) => ({ orders: [order, ...state.orders] }));
  },

  createOrder: async (orderData) => {
    const order = await ordersApi.create(orderData);
    set((state) => ({ orders: [order, ...state.orders] }));
    return order;
  },

  updateOrder: (id, updates) => {
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === id ? { ...o, ...updates, updatedAt: new Date().toISOString() } : o
      ),
    }));
  },

  updateItemStatus: async (orderId, itemId, status) => {
    const updated = await ordersApi.updateItemStatus(orderId, itemId, status);
    set((state) => ({
      orders: state.orders.map((o) => (o.id === orderId ? updated : o)),
    }));
  },

  cancelOrder: async (id) => {
    const updated = await ordersApi.cancel(id);
    set((state) => ({
      orders: state.orders.map((o) => (o.id === id ? updated : o)),
    }));
  },

  completeOrder: async (id, paymentMethod) => {
    const updated = await ordersApi.completePayment(id, paymentMethod);
    set((state) => ({
      orders: state.orders.map((o) => (o.id === id ? updated : o)),
    }));
  },

  getOrderById: (id) => get().orders.find((o) => o.id === id),

  getOrdersByStatus: (status) => {
    if (status === 'all') return get().orders;
    return get().orders.filter((o) => o.status === status);
  },

  getOrdersByServer: (serverId) => {
    return get().orders.filter((o) => o.serverId === serverId);
  },

  getOrdersByTable: (tableNumber) => {
    return get().orders.filter((o) => o.tableNumber === tableNumber);
  },

  getTodayOrders: () => {
    const today = new Date().toDateString();
    return get().orders.filter((o) => new Date(o.createdAt).toDateString() === today);
  },
}));
