import { useState } from 'react';
import { Moon, Sun, Bell, Shield, Palette, Monitor, Smartphone } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useThemeStore } from '@/store/themeStore';
import { useSettingsStore } from '@/store/settingsStore';
import { authApi } from '@/api';

export function Settings() {
  const { isDark, toggle } = useThemeStore();
  const { notifications, sound, compactView, setNotifications, setSound, setCompactView } = useSettingsStore();
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChangePin = async () => {
    if (newPin !== confirmPin) { toast.error('PINs do not match'); return; }
    if (!/^\d{4}$/.test(newPin)) { toast.error('PIN must be 4 digits'); return; }
    setSaving(true);
    try {
      await authApi.changePin(currentPin, newPin);
      toast.success('PIN updated successfully');
      setPinModalOpen(false);
      setCurrentPin(''); setNewPin(''); setConfirmPin('');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to update PIN');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Settings</h1>
        <p className="text-sm text-secondary-500 mt-1">Manage your preferences</p>
      </div>

      <Card padding="md">
        <h3 className="font-semibold text-secondary-900 dark:text-secondary-100 mb-4 flex items-center gap-2">
          <Palette size={18} /> Appearance
        </h3>
        <div className="space-y-4">
          <ToggleRow
            icon={isDark ? <Moon size={18} /> : <Sun size={18} />}
            title="Dark Mode"
            subtitle="Toggle dark/light theme"
            enabled={isDark}
            onToggle={toggle}
          />
          <ToggleRow
            icon={<Monitor size={18} />}
            title="Compact View"
            subtitle="Reduce spacing in tables and lists"
            enabled={compactView}
            onToggle={() => setCompactView(!compactView)}
          />
        </div>
      </Card>

      <Card padding="md">
        <h3 className="font-semibold text-secondary-900 dark:text-secondary-100 mb-4 flex items-center gap-2">
          <Bell size={18} /> Notifications
        </h3>
        <div className="space-y-4">
          <ToggleRow
            icon={<Bell size={18} />}
            title="Push Notifications"
            subtitle="Receive order alerts"
            enabled={notifications}
            onToggle={() => setNotifications(!notifications)}
          />
          <ToggleRow
            icon={<Smartphone size={18} />}
            title="Sound Effects"
            subtitle="Play sounds for new orders"
            enabled={sound}
            onToggle={() => setSound(!sound)}
          />
        </div>
      </Card>

      <Card padding="md">
        <h3 className="font-semibold text-secondary-900 dark:text-secondary-100 mb-4 flex items-center gap-2">
          <Shield size={18} /> Security
        </h3>
        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">Change PIN</p>
            <p className="text-xs text-secondary-400">Update your 4-digit login PIN</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setPinModalOpen(true)}>Update</Button>
        </div>
      </Card>

      <Modal
        isOpen={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        title="Change PIN"
        size="sm"
        footer={
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => setPinModalOpen(false)}>Cancel</Button>
            <Button onClick={handleChangePin} isLoading={saving}>Save PIN</Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Input label="Current PIN" value={currentPin} onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" maxLength={4} />
          <Input label="New PIN" value={newPin} onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" maxLength={4} />
          <Input label="Confirm New PIN" value={confirmPin} onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" maxLength={4} />
        </div>
      </Modal>
    </div>
  );
}

function ToggleRow({ icon, title, subtitle, enabled, onToggle }: {
  icon: React.ReactNode; title: string; subtitle: string; enabled: boolean; onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center gap-3">
        <span className="text-secondary-500">{icon}</span>
        <div>
          <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">{title}</p>
          <p className="text-xs text-secondary-400">{subtitle}</p>
        </div>
      </div>
      <button
        onClick={onToggle}
        className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${enabled ? 'bg-primary-600' : 'bg-secondary-300'}`}
      >
        <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${enabled ? 'translate-x-6' : ''}`} />
      </button>
    </div>
  );
}
