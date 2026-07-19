import { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { Staff } from '@/types';
import { STAFF_ROLES } from '@/utils/constants';

interface StaffFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  member?: Staff | null;
  onSave: (data: Partial<Staff> & { pin?: string }) => Promise<void>;
}

export function StaffFormModal({ isOpen, onClose, member, onSave }: StaffFormModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<Staff['role']>('server');
  const [shift, setShift] = useState<Staff['shift']>('morning');
  const [status, setStatus] = useState<Staff['status']>('active');
  const [pin, setPin] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (member) {
      setName(member.name);
      setEmail(member.email);
      setPhone(member.phone);
      setRole(member.role);
      setShift(member.shift);
      setStatus(member.status);
      setPin('');
    } else {
      setName(''); setEmail(''); setPhone(''); setRole('server');
      setShift('morning'); setStatus('active'); setPin('');
    }
    setError('');
  }, [isOpen, member]);

  const handleSubmit = async () => {
    if (!name.trim() || !email.trim()) { setError('Name and email are required'); return; }
    if (!member && (!pin || !/^\d{4}$/.test(pin))) { setError('4-digit PIN is required for new staff'); return; }
    setSaving(true);
    try {
      await onSave({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || '+20 100 000 0000',
        role,
        shift,
        status,
        startDate: member?.startDate ?? new Date().toISOString().split('T')[0],
        avatar: '',
        ...(pin ? { pin } : {}),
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
      title={member ? 'Edit Staff Member' : 'Add Staff Member'}
      footer={
        <div className="flex gap-3 justify-end">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} isLoading={saving}>Save</Button>
        </div>
      }
    >
      <div className="space-y-4">
        {error && <p className="text-sm text-red-500">{error}</p>}
        <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
        <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1.5">Role</label>
            <select value={role} onChange={(e) => setRole(e.target.value as Staff['role'])} className="w-full rounded-lg border border-secondary-300 dark:border-secondary-600 bg-white dark:bg-secondary-800 px-3 py-2 text-sm">
              {STAFF_ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Shift</label>
            <select value={shift} onChange={(e) => setShift(e.target.value as Staff['shift'])} className="w-full rounded-lg border border-secondary-300 dark:border-secondary-600 bg-white dark:bg-secondary-800 px-3 py-2 text-sm">
              {['morning', 'evening', 'night', 'flexible'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        {member && (
          <div>
            <label className="block text-sm font-medium mb-1.5">Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as Staff['status'])} className="w-full rounded-lg border border-secondary-300 dark:border-secondary-600 bg-white dark:bg-secondary-800 px-3 py-2 text-sm">
              {['active', 'inactive', 'on-leave'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        )}
        <Input
          label={member ? 'New PIN (leave blank to keep)' : 'PIN (4 digits)'}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
          inputMode="numeric"
          maxLength={4}
        />
      </div>
    </Modal>
  );
}
