import { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { MenuItemFormModal } from '@/components/menu/MenuItemFormModal';
import { menuApi } from '@/api';
import { formatCurrency } from '@/utils/formatters';
import type { MenuCategory, MenuItem } from '@/types';

export function MenuManagement() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [menuCategories, setMenuCategories] = useState<MenuCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [categories, items] = await Promise.all([
        menuApi.getCategories(),
        menuApi.getItems(),
      ]);
      setMenuCategories(categories);
      setMenuItems(items);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const toggleAvailability = async (item: MenuItem) => {
    const updated = await menuApi.toggleAvailability(item.id, !item.available);
    setMenuItems((prev) => prev.map((i) => (i.id === item.id ? updated : i)));
    toast.success(updated.available ? 'Item marked available' : 'Item marked unavailable');
  };

  const handleSave = async (data: Partial<MenuItem>) => {
    try {
      if (editingItem) {
        const updated = await menuApi.updateItem(editingItem.id, data);
        setMenuItems((prev) => prev.map((i) => (i.id === editingItem.id ? updated : i)));
        toast.success('Menu item updated');
      } else {
        const created = await menuApi.createItem(data as Omit<MenuItem, 'id'>);
        setMenuItems((prev) => [...prev, created]);
        setCategoryFilter('all');
        setSearch('');
        toast.success('Menu item added');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save menu item';
      toast.error(message);
      throw err;
    }
  };

  const filteredItems = menuItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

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
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Menu Management</h1>
          <p className="text-sm text-secondary-500 mt-1">
            {menuItems.length} items across {menuCategories.filter((c) => c.id !== 'all').length} categories
          </p>
        </div>
        <Button icon={<Plus size={16} />} onClick={() => { setEditingItem(null); setModalOpen(true); }}>
          Add New Item
        </Button>
      </div>

      <Card padding="md">
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search menu items..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-800 text-sm text-secondary-900 dark:text-secondary-100 placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {['all', ...menuCategories.filter(c => c.id !== 'all').map(c => c.id)].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  categoryFilter === cat
                    ? 'bg-primary-600 text-white'
                    : 'bg-secondary-100 dark:bg-secondary-800 text-secondary-600 dark:text-secondary-400'
                }`}
              >
                {cat === 'all' ? 'All' : menuCategories.find((c) => c.id === cat)?.name ?? cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-800/50"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-secondary-900 dark:text-secondary-100">{item.name}</h3>
                  <p className="text-xs text-secondary-400 mt-0.5 line-clamp-2">{item.description}</p>
                </div>
                <Badge variant={item.available ? 'success' : 'danger'}>
                  {item.available ? 'Available' : 'Unavailable'}
                </Badge>
              </div>
              <div className="flex items-center justify-between mt-3">
                <span className="text-lg font-bold text-primary-600">{formatCurrency(item.price)}</span>
                <div className="flex gap-1">
                  <button
                    onClick={() => toggleAvailability(item)}
                    className="p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 text-secondary-500"
                    title={item.available ? 'Mark unavailable' : 'Mark available'}
                  >
                    {item.available ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                  <button
                    onClick={() => { setEditingItem(item); setModalOpen(true); }}
                    className="p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 text-secondary-500"
                  >
                    <Edit2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <MenuItemFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        categories={menuCategories}
        item={editingItem}
        onSave={handleSave}
      />
    </div>
  );
}
