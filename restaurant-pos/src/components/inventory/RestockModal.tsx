import { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { InventoryItem } from '@/types';

interface RestockModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: InventoryItem | null;
  onRestock: (amount: number) => Promise<void>;
}

export function RestockModal({ isOpen, onClose, item, onRestock }: RestockModalProps) {
  const [amount, setAmount] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) setAmount('');
  }, [isOpen, item]);

  if (!item) return null;

  const handleSubmit = async () => {
    const qty = Number(amount);
    if (!qty || qty <= 0) return;
    setSaving(true);
    try {
      await onRestock(qty);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Restock: ${item.name}`}
      subtitle={`Current stock: ${item.quantity} ${item.unit}`}
      size="sm"
      footer={
        <div className="flex gap-3 justify-end">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} isLoading={saving}>Restock</Button>
        </div>
      }
    >
      <Input
        label={`Amount to add (${item.unit})`}
        type="number"
        min={1}
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />
    </Modal>
  );
}
