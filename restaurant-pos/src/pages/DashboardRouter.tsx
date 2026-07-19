import { useAuthStore } from '@/store/authStore';
import { isAdminPanel } from '@/utils/roles';
import { Dashboard as AdminDashboard } from './Dashboard';
import { StaffDashboard } from './StaffDashboard';

/** Admin sees full analytics; staff see role-based workspace. */
export function DashboardRouter() {
  const user = useAuthStore((s) => s.user);
  const role = user?.role ?? 'server';

  if (isAdminPanel(role)) {
    return <AdminDashboard />;
  }

  return <StaffDashboard />;
}
