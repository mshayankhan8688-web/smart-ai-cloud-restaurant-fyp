import { useState } from 'react';
import { Search, Plus, Clock, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import type { MenuItem } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { useCartStore } from '@/store/cartStore';
import { formatCurrency } from '@/utils/formatters';
import { useDebounce } from '@/hooks/useDebounce';
import { getFoodImage } from '@/utils/foodImages';

interface MenuGridProps {
  items: MenuItem[];
  onItemClick?: (item: MenuItem) => void;
}

export function MenuGrid({ items, onItemClick }: MenuGridProps) {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 200);
  const addItem = useCartStore((s) => s.addItem);

  const filteredItems = items.filter(
    (item) =>
      item.available &&
      (item.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        item.description.toLowerCase().includes(debouncedSearch.toLowerCase()))
  );

  return (
    <div>
      <div className="relative mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search menu items..."
          className="w-full pl-9 pr-4 py-2 rounded-xl border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-800 text-sm text-secondary-900 dark:text-secondary-100 placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-secondary-400">
          <AlertCircle size={32} className="mb-2" />
          <p className="text-sm">No items found</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {filteredItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                addItem(item);
                onItemClick?.(item);
                toast.success(`Added ${item.name}`);
              }}
              className="group relative bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 p-3 text-left hover:border-primary-300 dark:hover:border-primary-600 hover:shadow-md transition-all duration-200 active:scale-[0.98]"
            >
              <div className="aspect-video rounded-lg bg-secondary-100 dark:bg-secondary-900/40 mb-2.5 overflow-hidden">
                <img
                  src={getFoodImage(item.category, item.image, item.id)}
                  alt={item.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-start justify-between gap-1">
                  <h3 className="text-sm font-medium text-secondary-900 dark:text-secondary-100 line-clamp-1">
                    {item.name}
                  </h3>
                  {item.isPopular && (
                    <Badge variant="warning" size="sm">Popular</Badge>
                  )}
                </div>
                <p className="text-xs text-secondary-400 line-clamp-2">
                  {item.description}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-sm font-bold text-primary-600 dark:text-primary-400">
                    {formatCurrency(item.price)}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-secondary-400">
                    <Clock size={10} />
                    {item.preparationTime}min
                  </span>
                </div>
              </div>

              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-7 h-7 rounded-full bg-primary-600 text-white flex items-center justify-center shadow-lg">
                  <Plus size={14} />
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
