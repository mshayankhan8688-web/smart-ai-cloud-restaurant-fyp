import { useState, useEffect, useMemo } from 'react';
import {
  ShoppingCart,
  Trash2,
  Percent,
  User,
  ClipboardList,
  Plus,
  Minus,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useCartStore } from '@/store/cartStore';
import { CartItemRow } from './CartItem';
import { Button } from '@/components/ui/Button';
import { formatCurrency } from '@/utils/formatters';
import { tablesApi } from '@/api';
import type { Table } from '@/types';

const FALLBACK_TABLES: Table[] = Array.from({ length: 15 }, (_, i) => ({
  id: `fallback-tbl-${i + 1}`,
  number: i + 1,
  capacity: 4,
  status: 'available' as const,
  section: 'Main Hall',
}));

interface CartPanelProps {
  onCheckout: () => void;
}

export function CartPanel({ onCheckout }: CartPanelProps) {
  const {
    items, tableNumber, orderType, customerName, customerCount, notes, discount, discountType,
    removeItem, updateQuantity, clearCart,
    setTableNumber, setOrderType, setCustomerName, setCustomerCount, setNotes, setDiscount,
    getSubtotal, getTax, getServiceCharge, getDiscountAmount, getTotal, getItemCount,
  } = useCartStore();

  const [showDiscount, setShowDiscount] = useState(false);
  const [showOrderOptions, setShowOrderOptions] = useState(false);
  const [tables, setTables] = useState<Table[]>([]);

  useEffect(() => {
    tablesApi
      .getAll()
      .then((list) => setTables(list.length > 0 ? list : FALLBACK_TABLES))
      .catch(() => setTables(FALLBACK_TABLES));
  }, []);

  const itemCount = getItemCount();
  const subtotal = getSubtotal();
  const tax = getTax();
  const serviceCharge = getServiceCharge();
  const discountAmount = getDiscountAmount();
  const total = getTotal();
  const needsTable = orderType === 'dine-in' && !tableNumber;
  const tableChoices = useMemo(
    () => (tables.length > 0 ? tables : FALLBACK_TABLES),
    [tables]
  );

  const handleCheckout = () => {
    if (items.length === 0) {
      toast.error('Add items to the cart first');
      return;
    }
    if (needsTable) {
      setShowOrderOptions(true);
      toast.error('Select a table number before payment');
      return;
    }
    onCheckout();
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-200 dark:border-secondary-700">
      <div className="flex items-center justify-between px-4 py-3 border-b border-secondary-200 dark:border-secondary-700">
        <div className="flex items-center gap-2">
          <ShoppingCart size={18} className="text-primary-600" />
          <span className="font-semibold text-secondary-900 dark:text-secondary-100">
            Cart
          </span>
          {itemCount > 0 && (
            <span className="px-2 py-0.5 text-xs font-medium bg-primary-600 text-white rounded-full">
              {itemCount}
            </span>
          )}
        </div>
        {itemCount > 0 && (
          <button
            onClick={clearCart}
            className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600 transition-colors"
          >
            <Trash2 size={12} />
            Clear
          </button>
        )}
      </div>

      {/* Order options bar */}
      <div className="px-4 py-2 border-b border-secondary-100 dark:border-secondary-700/50">
        <button
          onClick={() => setShowOrderOptions(!showOrderOptions)}
          className="flex items-center gap-2 text-xs text-secondary-500 hover:text-secondary-700 dark:hover:text-secondary-300 transition-colors w-full"
        >
          <ClipboardList size={14} />
          <span className="flex-1 text-left">
            {orderType === 'dine-in' ? `Table ${tableNumber || '—'}` :
             orderType === 'takeaway' ? 'Takeaway' : 'Delivery'}
            {customerName ? ` · ${customerName}` : ''}
          </span>
          {showOrderOptions ? <Minus size={14} /> : <Plus size={14} />}
        </button>

        {showOrderOptions && (
          <div className="mt-2 space-y-2 animate-slide-up">
            <div className="flex gap-2">
              {(['dine-in', 'takeaway', 'delivery'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => {
                    setOrderType(type);
                    if (type !== 'dine-in') setTableNumber(null);
                  }}
                  className={`flex-1 px-2 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                    orderType === type
                      ? 'bg-primary-600 text-white'
                      : 'bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-400 hover:bg-secondary-200 dark:hover:bg-secondary-600'
                  }`}
                >
                  {type === 'dine-in' ? 'Dine In' : type === 'takeaway' ? 'Takeaway' : 'Delivery'}
                </button>
              ))}
            </div>

            {orderType === 'dine-in' && (
              <div className="space-y-1.5">
                <p className="text-[11px] text-secondary-500">
                  Select table {needsTable ? '(required for payment)' : ''}
                </p>
                <div className="flex flex-wrap gap-2">
                  {tableChoices.map((table) => (
                    <button
                      key={table.id}
                      type="button"
                      onClick={() => setTableNumber(table.number)}
                      className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${
                        tableNumber === table.number
                          ? 'bg-primary-600 text-white'
                          : table.status === 'available'
                            ? 'bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-400 hover:bg-secondary-200 dark:hover:bg-secondary-600'
                            : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                      }`}
                      title={`Table ${table.number} - ${table.status}`}
                    >
                      {table.number}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder={orderType === 'dine-in' ? 'Customer name (optional)' : 'Customer name'}
              className="w-full px-3 py-1.5 rounded-lg border border-secondary-200 dark:border-secondary-700 bg-transparent text-xs text-secondary-900 dark:text-secondary-100 placeholder-secondary-400 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />

            {(orderType === 'dine-in') && (
              <div className="flex items-center gap-2">
                <User size={12} className="text-secondary-400" />
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <button
                      key={n}
                      onClick={() => setCustomerCount(n)}
                      className={`w-7 h-7 rounded text-xs font-medium transition-colors ${
                        customerCount === n
                          ? 'bg-primary-600 text-white'
                          : 'bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-400'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Order notes..."
              className="w-full px-3 py-1.5 rounded-lg border border-secondary-200 dark:border-secondary-700 bg-transparent text-xs text-secondary-900 dark:text-secondary-100 placeholder-secondary-400 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>
        )}
      </div>

      {/* Cart items */}
      <div className="flex-1 overflow-y-auto px-4">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-secondary-400 py-8">
            <ShoppingCart size={32} className="mb-2 opacity-50" />
            <p className="text-sm">Cart is empty</p>
            <p className="text-xs mt-1">Click menu items to add them</p>
          </div>
        ) : (
          <div className="py-2">
            {items.map((item) => (
              <CartItemRow
                key={item.id}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeItem}
              />
            ))}
          </div>
        )}
      </div>

      {/* Summary */}
      {items.length > 0 && (
        <div className="border-t border-secondary-200 dark:border-secondary-700 px-4 py-3 space-y-1.5">
          <div className="flex justify-between text-xs text-secondary-500">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-xs text-secondary-500">
            <span>Tax (10%)</span>
            <span>{formatCurrency(tax)}</span>
          </div>
          <div className="flex justify-between text-xs text-secondary-500">
            <span>Service Charge (5%)</span>
            <span>{formatCurrency(serviceCharge)}</span>
          </div>

          {/* Discount */}
          <div>
            <button
              onClick={() => setShowDiscount(!showDiscount)}
              className="flex items-center gap-1 text-xs text-secondary-500 hover:text-primary-600 transition-colors"
            >
              <Percent size={12} />
              {discount > 0 ? `Discount: ${discount}${discountType === 'percentage' ? '%' : '$'}` : 'Add discount'}
            </button>
            {showDiscount && (
              <div className="flex gap-2 mt-2 animate-slide-up">
                <input
                  type="number"
                  value={discount || ''}
                  onChange={(e) => setDiscount(Number(e.target.value), discountType)}
                  placeholder="0"
                  className="w-20 px-2 py-1 rounded border border-secondary-200 dark:border-secondary-700 bg-transparent text-xs text-secondary-900 dark:text-secondary-100 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
                <button
                  onClick={() => setDiscount(discount, 'percentage')}
                  className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                    discountType === 'percentage' ? 'bg-primary-600 text-white' : 'bg-secondary-100 dark:bg-secondary-700 text-secondary-600'
                  }`}
                >
                  %
                </button>
                <button
                  onClick={() => setDiscount(discount, 'fixed')}
                  className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                    discountType === 'fixed' ? 'bg-primary-600 text-white' : 'bg-secondary-100 dark:bg-secondary-700 text-secondary-600'
                  }`}
                >
                  $
                </button>
              </div>
            )}
          </div>

          {discountAmount > 0 && (
            <div className="flex justify-between text-xs text-green-600">
              <span>Discount</span>
              <span>-{formatCurrency(discountAmount)}</span>
            </div>
          )}

          <div className="flex justify-between text-sm font-bold text-secondary-900 dark:text-secondary-100 pt-2 border-t border-secondary-200 dark:border-secondary-700">
            <span>Total</span>
            <span className="text-primary-600">{formatCurrency(total)}</span>
          </div>

          <Button
            onClick={handleCheckout}
            size="lg"
            className="w-full mt-2"
            disabled={items.length === 0}
          >
            {needsTable ? 'Select table to pay' : 'Proceed to Payment'}
          </Button>
          {needsTable && (
            <p className="text-[11px] text-center text-amber-600 mt-1">
              Open order options above and pick a table, or switch to Takeaway
            </p>
          )}
        </div>
      )}
    </div>
  );
}
