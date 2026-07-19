import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, ClipboardList, CookingPot, Menu, Package, Users, LayoutDashboard, BarChart3, ArrowRight, Brain } from 'lucide-react';
import { menuApi } from '@/api';
import { useKeyboard } from '@/hooks/useKeyboard';
import { useAuthStore } from '@/store/authStore';
import { canAccessRoute } from '@/utils/roles';
import type { MenuItem } from '@/types';

interface SearchModalProps {
  onClose: () => void;
}

const searchablePages = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, category: 'Pages' },
  { label: 'POS System', path: '/pos', icon: ShoppingCart, category: 'Pages' },
  { label: 'Kitchen Display', path: '/kitchen', icon: CookingPot, category: 'Pages' },
  { label: 'Orders', path: '/orders', icon: ClipboardList, category: 'Pages' },
  { label: 'Menu Management', path: '/manage-menu', icon: Menu, category: 'Pages' },
  { label: 'Inventory', path: '/inventory', icon: Package, category: 'Pages' },
  { label: 'Staff', path: '/staff', icon: Users, category: 'Pages' },
  { label: 'AI Features', path: '/ai-features', icon: Brain, category: 'Pages' },
  { label: 'Reports', path: '/reports', icon: BarChart3, category: 'Pages' },
];

export default function SearchModal({ onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const role = user?.role ?? 'server';

  useEffect(() => {
    menuApi.getItems().then(setMenuItems).catch(() => setMenuItems([]));
  }, []);

  useKeyboard([
    { key: 'Escape', handler: onClose },
    { key: 'k', ctrl: true, handler: () => { /* handled by parent */ } },
  ]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const filteredPages = searchablePages.filter(
    (p) =>
      p.label.toLowerCase().includes(query.toLowerCase()) &&
      canAccessRoute(role, p.path)
  );

  const filteredMenuItems = menuItems
    .filter((item) =>
      item.name.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase())
    )
    .slice(0, 5);

  const allResults = [
    ...filteredPages.map((p) => ({ type: 'page' as const, data: p })),
    ...filteredMenuItems.map((item) => ({ type: 'menu-item' as const, data: item })),
  ];

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, allResults.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && allResults[selectedIndex]) {
      const result = allResults[selectedIndex];
      if (result.type === 'page') {
        navigate(result.data.path);
        onClose();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] animate-fade-in">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-xl mx-4 bg-white dark:bg-secondary-800 rounded-2xl shadow-2xl animate-scale-in overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-secondary-200 dark:border-secondary-700">
          <Search size={18} className="text-secondary-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search pages, menu items..."
            className="flex-1 bg-transparent text-sm text-secondary-900 dark:text-secondary-100 placeholder-secondary-400 outline-none"
          />
          <kbd className="px-1.5 py-0.5 rounded bg-secondary-100 dark:bg-secondary-700 text-xs text-secondary-500">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filteredPages.length > 0 && (
            <div>
              <p className="px-3 py-1.5 text-xs font-semibold text-secondary-400 uppercase tracking-wider">Pages</p>
              {filteredPages.map((page, idx) => {
                const Icon = page.icon;
                const isSelected = allResults.indexOf({ type: 'page', data: page }) === selectedIndex;
                return (
                  <button
                    key={page.path}
                    onClick={() => { navigate(page.path); onClose(); }}
                    className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-colors ${
                      isSelected ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400' : 'text-secondary-600 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-700/50'
                    }`}
                  >
                    <Icon size={18} />
                    <span>{page.label}</span>
                    <ArrowRight size={14} className="ml-auto opacity-50" />
                  </button>
                );
              })}
            </div>
          )}

          {filteredMenuItems.length > 0 && (
            <div className="mt-2">
              <p className="px-3 py-1.5 text-xs font-semibold text-secondary-400 uppercase tracking-wider">Menu Items</p>
              {filteredMenuItems.map((item, idx) => {
                const globalIdx = filteredPages.length + idx;
                const isSelected = selectedIndex === globalIdx;
                return (
                  <button
                    key={item.id}
                    onClick={() => { navigate('/pos'); onClose(); }}
                    className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-colors ${
                      isSelected ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400' : 'text-secondary-600 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-700/50'
                    }`}
                  >
                    <div className="w-6 h-6 rounded bg-secondary-100 dark:bg-secondary-700 flex items-center justify-center text-xs">🍽</div>
                    <div className="text-left">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-xs text-secondary-400">${item.price.toFixed(2)}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {allResults.length === 0 && (
            <p className="py-8 text-center text-sm text-secondary-400">
              No results found for "{query}"
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
