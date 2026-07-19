import { useEffect, useState } from 'react';
import { CategoryTabs } from '@/components/pos/CategoryTabs';
import { MenuGrid } from '@/components/pos/MenuGrid';
import { CartPanel } from '@/components/pos/CartPanel';
import { PaymentModal } from '@/components/pos/PaymentModal';
import { Spinner } from '@/components/ui/Spinner';
import { useCartStore } from '@/store/cartStore';
import { menuApi } from '@/api';
import type { MenuCategory, MenuItem } from '@/types';

export function POS() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [showPayment, setShowPayment] = useState(false);
  const [menuCategories, setMenuCategories] = useState<MenuCategory[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const getTotal = useCartStore((s) => s.getTotal);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [categories, items] = await Promise.all([
          menuApi.getCategories(),
          menuApi.getItems({ available: true }),
        ]);
        setMenuCategories(categories);
        setMenuItems(items);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filteredItems =
    activeCategory === 'all'
      ? menuItems
      : menuItems.filter((item) => item.category === activeCategory);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-[calc(100vh-8rem)]">
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">
              POS System
            </h1>
            <p className="text-sm text-secondary-500">
              Select items to add to order
            </p>
          </div>
        </div>

        <CategoryTabs
          categories={menuCategories}
          activeCategory={activeCategory}
          onSelect={setActiveCategory}
        />

        <div className="flex-1 overflow-y-auto mt-4 pr-1">
          <MenuGrid items={filteredItems} />
        </div>
      </div>

      <div className="w-full lg:w-96 shrink-0">
        <CartPanel onCheckout={() => setShowPayment(true)} />
      </div>

      <PaymentModal
        isOpen={showPayment}
        onClose={() => setShowPayment(false)}
        total={getTotal()}
      />
    </div>
  );
}
