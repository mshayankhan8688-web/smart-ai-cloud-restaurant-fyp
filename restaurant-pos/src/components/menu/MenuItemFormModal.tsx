import { useEffect, useState, useMemo } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { MenuCategory, MenuItem } from '@/types';

interface MenuItemFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: MenuCategory[];
  item?: MenuItem | null;
  onSave: (data: Partial<MenuItem>) => Promise<void>;
}

export function MenuItemFormModal({ isOpen, onClose, categories, item, onSave }: MenuItemFormModalProps) {
  const editableCategories = useMemo(
    () => categories.filter((c) => c.id !== 'all'),
    [categories]
  );
  const defaultCategory = editableCategories[0]?.id ?? 'starters';
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState(defaultCategory);
  const [preparationTime, setPreparationTime] = useState('15');
  const [available, setAvailable] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (item) {
      setName(item.name);
      setDescription(item.description);
      setPrice(String(item.price));
      setCategory(item.category);
      setPreparationTime(String(item.preparationTime));
      setAvailable(item.available);
    } else {
      setName('');
      setDescription('');
      setPrice('');
      setCategory(defaultCategory);
      setPreparationTime('15');
      setAvailable(true);
    }
    setError('');
  }, [isOpen, item?.id, defaultCategory]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!name.trim()) { setError('Name is required'); return; }
    if (!price || Number(price) <= 0) { setError('Valid price is required'); return; }
    setSaving(true);
    setError('');
    try {
      await onSave({
        name: name.trim(),
        description: description.trim(),
        price: Number(price),
        category,
        preparationTime: Number(preparationTime) || 15,
        available,
        image: item?.image ?? '',
        allergens: item?.allergens ?? [],
      });
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={item ? 'Edit Menu Item' : 'Add Menu Item'}
      size="md"
      footer={
        <div className="flex gap-3 justify-end">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="menu-item-form" isLoading={saving}>
            {item ? 'Save Changes' : 'Add Item'}
          </Button>
        </div>
      }
    >
      <form id="menu-item-form" onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="text-sm text-red-500">{error}</p>}
        <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <div>
          <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1.5">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-secondary-300 dark:border-secondary-600 bg-white dark:bg-secondary-800 px-3 py-2 text-sm text-secondary-900 dark:text-secondary-100"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input label="Price ($)" type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
          <Input label="Prep Time (min)" type="number" value={preparationTime} onChange={(e) => setPreparationTime(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1.5">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border border-secondary-300 dark:border-secondary-600 bg-white dark:bg-secondary-800 px-3 py-2 text-sm text-secondary-900 dark:text-secondary-100"
          >
            {editableCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-2 text-sm text-secondary-700 dark:text-secondary-300">
          <input type="checkbox" checked={available} onChange={(e) => setAvailable(e.target.checked)} />
          Available for ordering
        </label>
      </form>
    </Modal>
  );
}
