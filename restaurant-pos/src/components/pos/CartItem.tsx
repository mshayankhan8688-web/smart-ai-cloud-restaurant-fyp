import { Minus, Plus, Trash2 } from 'lucide-react';
import type { CartItem as CartItemType } from '@/types';
import { formatCurrency } from '@/utils/formatters';

interface CartItemProps {
  item: CartItemType;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}

export function CartItemRow({ item, onUpdateQuantity, onRemove }: CartItemProps) {
  const lineTotal = item.menuItem.price * item.quantity;

  return (
    <div className="flex items-center gap-3 py-3 border-b border-secondary-100 dark:border-secondary-700/50 last:border-0 animate-slide-up">
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between">
          <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100 truncate">
            {item.menuItem.name}
          </p>
          <span className="text-sm font-semibold text-secondary-900 dark:text-secondary-100 ml-2 shrink-0">
            {formatCurrency(lineTotal)}
          </span>
        </div>
        <p className="text-xs text-secondary-400">
          {formatCurrency(item.menuItem.price)} each
        </p>
        {item.notes && (
          <p className="text-xs text-secondary-400 italic mt-0.5">Note: {item.notes}</p>
        )}
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
          className="p-1 rounded-md text-secondary-400 hover:text-secondary-600 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
          aria-label="Decrease quantity"
        >
          <Minus size={14} />
        </button>
        <span className="w-8 text-center text-sm font-medium text-secondary-900 dark:text-secondary-100">
          {item.quantity}
        </span>
        <button
          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
          className="p-1 rounded-md text-secondary-400 hover:text-secondary-600 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
          aria-label="Increase quantity"
        >
          <Plus size={14} />
        </button>
        <button
          onClick={() => onRemove(item.id)}
          className="p-1 rounded-md text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 ml-1 transition-colors"
          aria-label="Remove item"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
