import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Menu,
  Moon,
  Sun,
  Search,
  Settings,
  ChevronDown,
  LogOut,
} from 'lucide-react';
import { NotificationDropdown } from './NotificationDropdown';
import { useThemeStore } from '@/store/themeStore';
import { useAuthStore } from '@/store/authStore';
import { getInitials } from '@/utils/formatters';
import { getRoleLabel, isAdminPanel } from '@/utils/roles';

interface HeaderProps {
  onMenuClick: () => void;
  onSearchClick: () => void;
  sidebarOpen?: boolean;
}

export function Header({ onMenuClick, onSearchClick, sidebarOpen = false }: HeaderProps) {
  const { isDark, toggle } = useThemeStore();
  const { user, logout } = useAuthStore();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/80 dark:bg-secondary-800/80 backdrop-blur-md border-b border-secondary-200 dark:border-secondary-700">
      <div className="flex items-center justify-between h-full px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className={`flex items-center justify-center w-11 h-11 rounded-xl border-2 shadow-sm transition-all duration-200 ${
              sidebarOpen
                ? 'border-primary-500 bg-primary-600 text-white shadow-primary-500/30'
                : 'border-primary-200 dark:border-primary-700 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/50 hover:border-primary-400'
            }`}
            aria-label="Toggle navigation menu"
            aria-expanded={sidebarOpen}
          >
            <Menu size={24} strokeWidth={2.5} />
          </button>
          <button
            onClick={onSearchClick}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary-100 dark:bg-secondary-700 text-secondary-400 text-sm hover:bg-secondary-200 dark:hover:bg-secondary-600 transition-colors"
          >
            <Search size={16} />
            <span>Search...</span>
            <kbd className="hidden lg:inline-flex px-1.5 py-0.5 rounded bg-secondary-200 dark:bg-secondary-600 text-xs font-medium text-secondary-500">
              Ctrl+K
            </kbd>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            className="p-2 rounded-lg text-secondary-500 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <NotificationDropdown />

          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs font-semibold">
                {user ? getInitials(user.name) : '?'}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium text-secondary-700 dark:text-secondary-300 leading-tight">
                  {user?.name || 'User'}
                </p>
                <p className="text-xs text-secondary-400">
                  {user ? getRoleLabel(user.role) : 'Guest'}
                  {user && (
                    <span className={`ml-1.5 ${isAdminPanel(user.role) ? 'text-primary-600' : 'text-accent-600'}`}>
                      · {isAdminPanel(user.role) ? 'Admin' : 'Staff'}
                    </span>
                  )}
                </p>
              </div>
              <ChevronDown size={14} className="hidden md:block text-secondary-400" />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-secondary-800 rounded-xl shadow-lg border border-secondary-200 dark:border-secondary-700 py-1 animate-scale-in origin-top-right">
                <div className="px-4 py-3 border-b border-secondary-200 dark:border-secondary-700">
                  <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">
                    {user?.name}
                  </p>
                  <p className="text-xs text-secondary-400">{user?.email}</p>
                </div>
                <Link
                  to="/settings"
                  onClick={() => setShowProfileMenu(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-secondary-600 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-700/50"
                >
                  <Settings size={16} />
                  Settings
                </Link>
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    logout();
                  }}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 w-full"
                >
                  <LogOut size={16} />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
