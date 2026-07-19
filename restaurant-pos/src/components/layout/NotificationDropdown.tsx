import { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { notificationsApi } from '@/api';
import type { Notification } from '@/types';
import { formatRelativeTime } from '@/utils/formatters';

interface NotificationDropdownProps {
  onCountChange?: (count: number) => void;
}

export function NotificationDropdown({ onCountChange }: NotificationDropdownProps) {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    notificationsApi.getAll().then(setNotifications).catch(() => setNotifications([]));
    const id = setInterval(() => {
      notificationsApi.getAll().then(setNotifications).catch(() => {});
    }, 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    onCountChange?.(unreadCount);
  }, [unreadCount, onCountChange]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const markRead = async (id: string) => {
    await notificationsApi.markRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-lg text-secondary-500 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-secondary-800 rounded-xl shadow-lg border border-secondary-200 dark:border-secondary-700 py-2 animate-scale-in origin-top-right z-50">
          <p className="px-4 py-2 text-sm font-semibold text-secondary-900 dark:text-secondary-100 border-b border-secondary-200 dark:border-secondary-700">
            Notifications {unreadCount > 0 && `(${unreadCount})`}
          </p>
          <div className="max-h-72 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="px-4 py-6 text-sm text-secondary-400 text-center">No notifications</p>
            ) : (
              notifications.map((n) => (
                <button
                  key={n.id}
                  onClick={() => !n.read && markRead(n.id)}
                  className={`w-full text-left px-4 py-3 hover:bg-secondary-50 dark:hover:bg-secondary-700/50 border-b border-secondary-100 dark:border-secondary-700/50 ${
                    !n.read ? 'bg-primary-50/50 dark:bg-primary-900/10' : ''
                  }`}
                >
                  <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">{n.title}</p>
                  <p className="text-xs text-secondary-500 mt-0.5">{n.message}</p>
                  <p className="text-xs text-secondary-400 mt-1">{formatRelativeTime(n.createdAt)}</p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
