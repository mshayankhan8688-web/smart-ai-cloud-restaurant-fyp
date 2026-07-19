import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Layout } from '@/components/layout/Layout';
import { PublicNavbar } from '@/components/public/PublicNavbar';
import { PublicFooter } from '@/components/public/PublicFooter';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { Spinner } from '@/components/ui/Spinner';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import {
  canAccessRoute,
  getDefaultRoute,
} from '@/utils/roles';

const Login = lazy(() => import('@/pages/Login').then((m) => ({ default: m.Login })));
const Home = lazy(() => import('@/pages/Home').then((m) => ({ default: m.Home })));
const PublicMenu = lazy(() => import('@/pages/PublicMenu').then((m) => ({ default: m.PublicMenu })));
const Dashboard = lazy(() => import('@/pages/DashboardRouter').then((m) => ({ default: m.DashboardRouter })));
const POS = lazy(() => import('@/pages/POS').then((m) => ({ default: m.POS })));
const Kitchen = lazy(() => import('@/pages/Kitchen').then((m) => ({ default: m.Kitchen })));
const Orders = lazy(() => import('@/pages/Orders').then((m) => ({ default: m.Orders })));
const MenuManagement = lazy(() => import('@/pages/MenuManagement').then((m) => ({ default: m.MenuManagement })));
const Inventory = lazy(() => import('@/pages/Inventory').then((m) => ({ default: m.Inventory })));
const Staff = lazy(() => import('@/pages/Staff').then((m) => ({ default: m.Staff })));
const Reports = lazy(() => import('@/pages/Reports').then((m) => ({ default: m.Reports })));
const AIFeatures = lazy(() => import('@/pages/AIFeatures').then((m) => ({ default: m.AIFeatures })));
const Settings = lazy(() => import('@/pages/Settings').then((m) => ({ default: m.Settings })));
const NotFound = lazy(() => import('@/pages/NotFound').then((m) => ({ default: m.NotFound })));

function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-secondary-50">
      <PublicNavbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RoleRoute({ path, children }: { path: string; children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  if (!user || !canAccessRoute(user.role, path)) {
    return <Navigate to={getDefaultRoute(user?.role ?? 'server')} replace />;
  }
  return <>{children}</>;
}

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Spinner size="lg" />
    </div>
  );
}

function AppRoutes() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />}
      />
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/men" element={<Navigate to="/menu" replace />} />
        <Route path="/menu" element={<PublicMenu />} />
      </Route>
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<RoleRoute path="/dashboard"><Dashboard /></RoleRoute>} />
        <Route path="/pos" element={<RoleRoute path="/pos"><POS /></RoleRoute>} />
        <Route path="/kitchen" element={<RoleRoute path="/kitchen"><Kitchen /></RoleRoute>} />
        <Route path="/orders" element={<RoleRoute path="/orders"><Orders /></RoleRoute>} />
        <Route path="/manage-menu" element={<RoleRoute path="/manage-menu"><MenuManagement /></RoleRoute>} />
        <Route path="/inventory" element={<RoleRoute path="/inventory"><Inventory /></RoleRoute>} />
        <Route path="/staff" element={<RoleRoute path="/staff"><Staff /></RoleRoute>} />
        <Route path="/ai-features" element={<RoleRoute path="/ai-features"><AIFeatures /></RoleRoute>} />
        <Route path="/reports" element={<RoleRoute path="/reports"><Reports /></RoleRoute>} />
        <Route path="/settings" element={<RoleRoute path="/settings"><Settings /></RoleRoute>} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default function App() {
  const isDark = useThemeStore((s) => s.isDark);
  const validateSession = useAuthStore((s) => s.validateSession);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    if (isAuthenticated) {
      validateSession();
    }
  }, [isAuthenticated, validateSession]);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <AppRoutes />
        </Suspense>
      </BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: '12px',
            padding: '12px 16px',
            fontSize: '14px',
          },
          success: {
            iconTheme: { primary: '#22c55e', secondary: '#fff' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#fff' },
          },
        }}
      />
    </ErrorBoundary>
  );
}
