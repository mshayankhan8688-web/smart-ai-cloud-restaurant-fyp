import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, MenuItem } from '@/types';
import { generateId } from '@/utils/formatters';

interface CartState {
  items: CartItem[];
  tableNumber: number | null;
  customerName: string;
  customerCount: number;
  orderType: 'dine-in' | 'takeaway' | 'delivery';
  notes: string;
  discount: number;
  discountType: 'percentage' | 'fixed';

  addItem: (menuItem: MenuItem, quantity?: number, notes?: string) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  updateNotes: (id: string, notes: string) => void;
  clearCart: () => void;

  setTableNumber: (table: number | null) => void;
  setCustomerName: (name: string) => void;
  setCustomerCount: (count: number) => void;
  setOrderType: (type: 'dine-in' | 'takeaway' | 'delivery') => void;
  setNotes: (notes: string) => void;
  setDiscount: (discount: number, type: 'percentage' | 'fixed') => void;

  getSubtotal: () => number;
  getTax: () => number;
  getServiceCharge: () => number;
  getDiscountAmount: () => number;
  getTotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      tableNumber: null,
      customerName: '',
      customerCount: 1,
      orderType: 'dine-in',
      notes: '',
      discount: 0,
      discountType: 'percentage',

      addItem: (menuItem, quantity = 1, notes = '') => {
        const items = get().items;
        const existing = items.find(
          (item) => item.menuItem.id === menuItem.id && item.notes === notes
        );

        if (existing) {
          set({
            items: items.map((item) =>
              item.id === existing.id
                ? { ...item, quantity: item.quantity + quantity }
                : item
            ),
          });
        } else {
          set({
            items: [
              ...items,
              {
                id: generateId(),
                menuItem,
                quantity,
                notes,
              },
            ],
          });
        }
      },

      removeItem: (id) => {
        set({ items: get().items.filter((item) => item.id !== id) });
      },

      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }
        set({
          items: get().items.map((item) =>
            item.id === id ? { ...item, quantity } : item
          ),
        });
      },

      updateNotes: (id, notes) => {
        set({
          items: get().items.map((item) =>
            item.id === id ? { ...item, notes } : item
          ),
        });
      },

      clearCart: () => {
        set({
          items: [],
          tableNumber: null,
          customerName: '',
          customerCount: 1,
          orderType: 'dine-in',
          notes: '',
          discount: 0,
          discountType: 'percentage',
        });
      },

      setTableNumber: (table) => set({ tableNumber: table }),
      setCustomerName: (name) => set({ customerName: name }),
      setCustomerCount: (count) => set({ customerCount: count }),
      setOrderType: (type) => set({ orderType: type }),
      setNotes: (notes) => set({ notes }),
      setDiscount: (discount, type) => set({ discount, discountType: type }),

      getSubtotal: () => {
        return get().items.reduce(
          (sum, item) => sum + item.menuItem.price * item.quantity,
          0
        );
      },

      getTax: () => {
        return get().getSubtotal() * 0.10;
      },

      getServiceCharge: () => {
        return get().getSubtotal() * 0.05;
      },

      getDiscountAmount: () => {
        const subtotal = get().getSubtotal();
        if (get().discountType === 'percentage') {
          return subtotal * (get().discount / 100);
        }
        return Math.min(get().discount, subtotal);
      },

      getTotal: () => {
        return (
          get().getSubtotal() +
          get().getTax() +
          get().getServiceCharge() -
          get().getDiscountAmount()
        );
      },

      getItemCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },
    }),
    {
      name: 'savory-cart',
      partialize: (state) => ({
        items: state.items,
        tableNumber: state.tableNumber,
        customerName: state.customerName,
        customerCount: state.customerCount,
        orderType: state.orderType,
        notes: state.notes,
        discount: state.discount,
        discountType: state.discountType,
      }),
    }
  )
);
