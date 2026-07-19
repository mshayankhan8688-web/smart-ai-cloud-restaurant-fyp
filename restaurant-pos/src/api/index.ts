import { apiRequest } from './client';
export { API_BASE } from './client';
import type {
  AuthUser,
  MenuCategory,
  MenuItem,
  Order,
  OrderItem,
  Staff,
  Table,
  InventoryItem,
  SalesData,
  Notification,
  DashboardStats,
  SalesForecastResult,
  WasteRevenueAnalysis,
  SentimentAnalysisReport,
} from '@/types';

export interface LoginResponse {
  user: AuthUser;
  token: string;
}

export interface SignupPayload {
  name: string;
  email: string;
  pin: string;
  phone?: string;
  role?: 'admin' | 'manager' | 'cashier';
}

export const authApi = {
  login: (email: string, password: string) =>
    apiRequest<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  signup: (data: SignupPayload) =>
    apiRequest<LoginResponse>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  loginWithPin: (pin: string) =>
    apiRequest<LoginResponse>('/auth/login/pin', {
      method: 'POST',
      body: JSON.stringify({ pin }),
    }),
  me: () => apiRequest<{ user: AuthUser }>('/auth/me'),
  resetPin: (email: string, newPin: string) =>
    apiRequest<{ message: string }>('/auth/reset-pin', {
      method: 'POST',
      body: JSON.stringify({ email, newPin }),
    }),
  changePin: (currentPin: string, newPin: string) =>
    apiRequest<{ message: string }>('/auth/pin', {
      method: 'PATCH',
      body: JSON.stringify({ currentPin, newPin }),
    }),
};

export const menuApi = {
  getCategories: () => apiRequest<MenuCategory[]>('/menu/categories'),
  getItems: (params?: { category?: string; available?: boolean; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.category) query.set('category', params.category);
    if (params?.available) query.set('available', 'true');
    if (params?.search) query.set('search', params.search);
    const qs = query.toString();
    return apiRequest<MenuItem[]>(`/menu/items${qs ? `?${qs}` : ''}`);
  },
  updateItem: (id: string, data: Partial<MenuItem>) =>
    apiRequest<MenuItem>(`/menu/items/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  toggleAvailability: (id: string, available: boolean) =>
    apiRequest<MenuItem>(`/menu/items/${id}/availability`, {
      method: 'PATCH',
      body: JSON.stringify({ available }),
    }),
  createItem: (data: Omit<MenuItem, 'id'> & { id?: string }) =>
    apiRequest<MenuItem>('/menu/items', { method: 'POST', body: JSON.stringify(data) }),
  deleteItem: (id: string) =>
    apiRequest<void>(`/menu/items/${id}`, { method: 'DELETE' }),
};

export const ordersApi = {
  getAll: (params?: { status?: string; date?: string; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.status) query.set('status', params.status);
    if (params?.date) query.set('date', params.date);
    if (params?.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return apiRequest<Order[]>(`/orders${qs ? `?${qs}` : ''}`);
  },
  create: (order: Omit<Order, 'id'> & { id?: string }) =>
    apiRequest<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    }),
  updateItemStatus: (orderId: string, itemId: string, status: OrderItem['status']) =>
    apiRequest<Order>(`/orders/${orderId}/items/${itemId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  completePayment: (orderId: string, paymentMethod: Order['paymentMethod']) =>
    apiRequest<Order>(`/orders/${orderId}/payment`, {
      method: 'POST',
      body: JSON.stringify({ paymentMethod }),
    }),
  cancel: (orderId: string) =>
    apiRequest<Order>(`/orders/${orderId}/cancel`, { method: 'PATCH' }),
};

export const tablesApi = {
  getAll: () => apiRequest<Table[]>('/tables'),
  update: (id: string, data: Partial<Table>) =>
    apiRequest<Table>(`/tables/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
};

export const staffApi = {
  getAll: (params?: { role?: string; status?: string; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.role) query.set('role', params.role);
    if (params?.status) query.set('status', params.status);
    if (params?.search) query.set('search', params.search);
    const qs = query.toString();
    return apiRequest<Staff[]>(`/staff${qs ? `?${qs}` : ''}`);
  },
  create: (data: Omit<Staff, 'id'> & { id?: string }) =>
    apiRequest<Staff>('/staff', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<Staff>) =>
    apiRequest<Staff>(`/staff/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
};

export const inventoryApi = {
  getAll: () => apiRequest<InventoryItem[]>('/inventory'),
  getLowStock: () => apiRequest<InventoryItem[]>('/inventory/low-stock'),
  restock: (id: string, restockAmount: number) =>
    apiRequest<InventoryItem>(`/inventory/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ restockAmount }),
    }),
  update: (id: string, data: Partial<InventoryItem>) =>
    apiRequest<InventoryItem>(`/inventory/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
};

export const analyticsApi = {
  getDashboard: () => apiRequest<DashboardStats>('/analytics/dashboard'),
  getSales: (period: '7days' | '30days' = '7days') =>
    apiRequest<SalesData[]>(`/analytics/sales?period=${period}`),
  getRevenueByCategory: () =>
    apiRequest<{ name: string; value: number; color: string }[]>('/analytics/revenue-by-category'),
  getTopSellingItems: (limit = 10) =>
    apiRequest<{ name: string; quantity: number; revenue: number }[]>(
      `/analytics/top-selling-items?limit=${limit}`
    ),
  getOrdersByHour: () =>
    apiRequest<{ hour: string; orders: number }[]>('/analytics/orders-by-hour'),
  getReportsSummary: (period: 'week' | 'month' = 'week') =>
    apiRequest<{
      salesData: SalesData[];
      totalRevenue: number;
      totalOrders: number;
      avgOrderValue: number;
    }>(`/analytics/reports/summary?period=${period}`),
  getForecast: (days: 7 | 14 = 7) =>
    apiRequest<SalesForecastResult>(`/analytics/forecast?days=${days}`),
  getWasteRevenueAnalysis: (period: 'week' | 'month' = 'week') =>
    apiRequest<WasteRevenueAnalysis>(`/analytics/waste-revenue?period=${period}`),
  getSentimentAnalysis: (period: 'week' | 'month' = 'week') =>
    apiRequest<SentimentAnalysisReport>(`/analytics/sentiment?period=${period}`),
};

export const notificationsApi = {
  getAll: (unreadOnly = false) =>
    apiRequest<Notification[]>(`/notifications${unreadOnly ? '?unread=true' : ''}`),
  markRead: (id: string) =>
    apiRequest<Notification>(`/notifications/${id}/read`, { method: 'PATCH' }),
};

export const chatApi = {
  send: (message: string, history: { role: 'user' | 'assistant'; content: string }[] = []) =>
    apiRequest<{ reply: string; source: 'gemini' | 'openai' | 'assistant' }>('/chat', {
      method: 'POST',
      body: JSON.stringify({ message, history }),
    }),
};
