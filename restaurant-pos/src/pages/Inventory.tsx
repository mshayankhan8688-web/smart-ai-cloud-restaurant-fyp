import { useState, useMemo, useEffect } from 'react';
import { Search, AlertTriangle, Download, Package, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { RestockModal } from '@/components/inventory/RestockModal';
import { inventoryApi } from '@/api';
import { formatCurrency } from '@/utils/formatters';
import { exportToCSV } from '@/utils/export';
import type { InventoryItem } from '@/types';

export function Inventory() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [restockItem, setRestockItem] = useState<InventoryItem | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const items = await inventoryApi.getAll();
        setInventoryItems(items);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const categories = useMemo(
    () => [...new Set(inventoryItems.map((i) => i.category))],
    [inventoryItems]
  );

  const filteredItems = inventoryItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.supplier.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const lowStockItems = inventoryItems.filter((i) => i.quantity <= i.minQuantity);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Inventory</h1>
          <p className="text-sm text-secondary-500 mt-1">
            {inventoryItems.length} items tracked
          </p>
        </div>
        <Button
          variant="outline"
          icon={<Download size={16} />}
          onClick={() => exportToCSV(filteredItems as unknown as Record<string, unknown>[], 'inventory')}
        >
          Export
        </Button>
      </div>

      {lowStockItems.length > 0 && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
          <AlertTriangle size={20} className="text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-amber-800 dark:text-amber-200">
              {lowStockItems.length} items low on stock
            </p>
            <p className="text-sm text-amber-600 dark:text-amber-400 mt-0.5">
              {lowStockItems.map((i) => i.name).join(', ')}
            </p>
          </div>
        </div>
      )}

      <Card padding="md">
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search inventory..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-800 text-sm text-secondary-900 dark:text-secondary-100 placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {['all', ...categories].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  categoryFilter === cat
                    ? 'bg-primary-600 text-white'
                    : 'bg-secondary-100 dark:bg-secondary-800 text-secondary-600 dark:text-secondary-400'
                }`}
              >
                {cat === 'all' ? 'All' : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-secondary-200 dark:border-secondary-700">
                <th className="text-left py-3 px-2 font-medium text-secondary-500">Item</th>
                <th className="text-left py-3 px-2 font-medium text-secondary-500">Category</th>
                <th className="text-right py-3 px-2 font-medium text-secondary-500">Qty</th>
                <th className="text-right py-3 px-2 font-medium text-secondary-500">Unit Cost</th>
                <th className="text-left py-3 px-2 font-medium text-secondary-500">Supplier</th>
                <th className="text-left py-3 px-2 font-medium text-secondary-500">Status</th>
                <th className="text-right py-3 px-2 font-medium text-secondary-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => {
                const isLow = item.quantity <= item.minQuantity;
                return (
                  <tr key={item.id} className="border-b border-secondary-100 dark:border-secondary-800">
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2">
                        <Package size={14} className="text-secondary-400" />
                        <span className="font-medium text-secondary-900 dark:text-secondary-100">
                          {item.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-secondary-500">{item.category}</td>
                    <td className="py-3 px-2 text-right">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="py-3 px-2 text-right">{formatCurrency(item.costPerUnit)}</td>
                    <td className="py-3 px-2 text-secondary-500">{item.supplier}</td>
                    <td className="py-3 px-2">
                      <Badge variant={isLow ? 'danger' : 'success'}>
                        {isLow ? 'Low Stock' : 'In Stock'}
                      </Badge>
                    </td>
                    <td className="py-3 px-2 text-right">
                      <button
                        onClick={() => setRestockItem(item)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-primary-50 dark:bg-primary-900/20 text-primary-600 hover:bg-primary-100"
                      >
                        <Plus size={12} /> Restock
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <RestockModal
        isOpen={!!restockItem}
        onClose={() => setRestockItem(null)}
        item={restockItem}
        onRestock={async (amount) => {
          if (!restockItem) return;
          const updated = await inventoryApi.restock(restockItem.id, amount);
          setInventoryItems((prev) => prev.map((i) => (i.id === restockItem.id ? updated : i)));
          toast.success(`Restocked ${amount} ${restockItem.unit}`);
        }}
      />
    </div>
  );
}
