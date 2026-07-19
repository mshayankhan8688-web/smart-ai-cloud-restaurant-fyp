import { useState, useEffect, type ReactNode, lazy, Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Spinner } from '@/components/ui/Spinner';
import { useOrderStore } from '@/store/orderStore';
import { useAuthStore } from '@/store/authStore';
import { isAdminPanel } from '@/utils/roles';
import { ChatWidget } from '@/components/chat/ChatWidget';

const SearchModal = lazy(() => import('./SearchModal'));

interface LayoutProps {
  children?: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const fetchOrders = useOrderStore((s) => s.fetchOrders);
  const user = useAuthStore((s) => s.user);
  const staffMode = user ? !isAdminPanel(user.role) : false;

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleMenuToggle = () => {
    if (window.innerWidth < 768) {
      setSidebarOpen((open) => !open);
    } else {
      setSidebarCollapsed((collapsed) => !collapsed);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onMenuClick={handleMenuToggle}
          onSearchClick={() => setSearchOpen(true)}
          sidebarOpen={sidebarOpen || sidebarCollapsed}
        />

        <main
          className={`flex-1 overflow-y-auto p-4 lg:p-6 ${
            staffMode
              ? 'bg-accent-50 dark:bg-accent-900/20'
              : 'bg-secondary-50 dark:bg-secondary-900/50'
          }`}
        >
          {children || <Outlet />}
        </main>
      </div>

      {searchOpen && (
        <Suspense fallback={null}>
          <SearchModal onClose={() => setSearchOpen(false)} />
        </Suspense>
      )}

      {user && isAdminPanel(user.role) && <ChatWidget />}
    </div>
  );
}
