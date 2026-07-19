import { NavLink, useLocation, Link } from 'react-router-dom';
import { X, PanelLeft, Globe, Shield, UserCircle } from 'lucide-react';
import { APP_NAME } from '@/utils/constants';
import { useAuthStore } from '@/store/authStore';
import {
  getNavItemsForRole,
  getBottomNavItemsForRole,
  getPanelLabel,
  isAdminPanel,
} from '@/utils/roles';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({ isOpen, onClose, collapsed, onToggleCollapse }: SidebarProps) {
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const role = user?.role ?? 'server';

  const filteredNavItems = getNavItemsForRole(role);
  const filteredBottomItems = getBottomNavItemsForRole(role);
  const panelLabel = getPanelLabel(role);
  const adminMode = isAdminPanel(role);

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div
        className={`flex items-center gap-3 px-6 h-16 border-b border-secondary-200 dark:border-secondary-700 shrink-0 bg-gradient-to-r ${
          adminMode
            ? 'from-primary-600 to-primary-800'
            : 'from-accent-600 to-accent-800'
        }`}
      >
        <div className="w-9 h-9 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center border border-white/25">
          {adminMode ? <Shield size={18} className="text-white" /> : <UserCircle size={18} className="text-white" />}
        </div>
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <h1 className="font-display font-semibold text-white truncate">
              {APP_NAME}
            </h1>
            <p className="text-xs text-white/70 truncate">
              {panelLabel}
            </p>
          </div>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {filteredNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => {
                if (window.innerWidth < 768) onClose();
              }}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? adminMode
                    ? 'bg-primary-50 text-primary-800 dark:bg-primary-900/30 dark:text-primary-300 shadow-sm border border-primary-200/60 dark:border-primary-800'
                    : 'bg-accent-50 text-accent-800 dark:bg-accent-900/30 dark:text-accent-300 shadow-sm border border-accent-200/60 dark:border-accent-800'
                  : 'text-secondary-600 hover:bg-secondary-100 dark:text-secondary-400 dark:hover:bg-secondary-700/50'
              } ${collapsed ? 'justify-center px-2' : ''}`}
              title={collapsed ? item.label : undefined}
            >
              <Icon size={20} className="shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="px-3 py-4 border-t border-secondary-200 dark:border-secondary-700">
        {filteredBottomItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => {
                if (window.innerWidth < 768) onClose();
              }}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                  : 'text-secondary-600 hover:bg-secondary-100 dark:text-secondary-400 dark:hover:bg-secondary-700/50'
              } ${collapsed ? 'justify-center px-2' : ''}`}
              title={collapsed ? item.label : undefined}
            >
              <Icon size={20} className="shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </div>

      <div className="px-3 py-3 border-t border-secondary-200 dark:border-secondary-700 space-y-1">
        <Link
          to="/"
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-accent-600 hover:bg-accent-50 dark:text-accent-400 dark:hover:bg-accent-900/20 transition-colors ${
            collapsed ? 'justify-center px-2' : ''
          }`}
          title={collapsed ? 'View Website' : undefined}
        >
          <Globe size={20} className="shrink-0" />
          {!collapsed && <span>View Website</span>}
        </Link>
        <button
          onClick={onToggleCollapse}
          className="hidden md:flex items-center justify-center gap-2 w-full p-2.5 rounded-xl border border-secondary-200 dark:border-secondary-600 text-secondary-500 hover:text-primary-600 hover:border-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/20 dark:hover:text-primary-400 transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <PanelLeft size={18} />
          {!collapsed && <span className="text-xs font-medium">Collapse</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-white dark:bg-secondary-800 shadow-xl transform transition-transform duration-300 ease-in-out md:hidden ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="absolute top-3 right-3">
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-secondary-400 hover:text-secondary-600 hover:bg-secondary-100 dark:hover:text-secondary-300 dark:hover:bg-secondary-700"
          >
            <X size={20} />
          </button>
        </div>
        {sidebarContent}
      </aside>

      <aside
        className={`hidden md:flex flex-col h-screen bg-white dark:bg-secondary-800 border-r border-secondary-200 dark:border-secondary-700 transition-all duration-300 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
