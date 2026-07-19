export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  available: boolean;
  preparationTime: number;
  allergens?: string[];
  isPopular?: boolean;
  isFeatured?: boolean;
}

export interface MenuCategory {
  id: string;
  name: string;
  icon: string;
  description?: string;
}

export interface CartItem {
  id: string;
  menuItem: MenuItem;
  quantity: number;
  notes?: string;
  modifiers?: { name: string; price: number }[];
}

export interface Table {
  id: string;
  number: number;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved' | 'cleaning';
  section: string;
  serverId?: string;
  orderId?: string;
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  quantity: number;
  price: number;
  notes?: string;
  status: 'pending' | 'preparing' | 'ready' | 'served' | 'cancelled';
  modifiers?: { name: string; price: number }[];
}

export interface Order {
  id: string;
  tableNumber: number;
  items: OrderItem[];
  total: number;
  subtotal: number;
  tax: number;
  serviceCharge: number;
  discount?: number;
  status: 'pending' | 'preparing' | 'ready' | 'served' | 'paid' | 'cancelled';
  paymentMethod?: 'cash' | 'card' | 'mobile' | 'other';
  paymentStatus: 'unpaid' | 'paid' | 'refunded';
  serverId: string;
  serverName: string;
  customerName?: string;
  customerCount: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  orderType: 'dine-in' | 'takeaway' | 'delivery';
}

export interface Staff {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'admin' | 'manager' | 'chef' | 'server' | 'cashier';
  avatar: string;
  status: 'active' | 'inactive' | 'on-leave';
  shift: 'morning' | 'evening' | 'night' | 'flexible';
  startDate: string;
  pin: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  unit: string;
  quantity: number;
  minQuantity: number;
  maxQuantity: number;
  costPerUnit: number;
  supplier: string;
  lastRestocked: string;
  expiryDate?: string;
}

export interface SalesData {
  date: string;
  revenue: number;
  orders: number;
  averageOrderValue: number;
  profit: number;
}

export interface DashboardStats {
  todayRevenue: number;
  todayOrders: number;
  activeTables: number;
  totalTables: number;
  activeStaff: number;
  totalStaff: number;
  revenueChange: number;
  ordersChange: number;
  tablesChange: number;
  staffChange: number;
}

export interface SalesForecastDay {
  date: string;
  predictedRevenue: number;
  predictedOrders: number;
  confidenceLow: number;
  confidenceHigh: number;
}

export interface SalesForecastResult {
  horizon: number;
  accuracy: number;
  ordersAccuracy: number;
  model: string;
  method: string;
  historical: SalesData[];
  forecast: SalesForecastDay[];
  backtest: { date: string; actual: number; predicted: number }[];
  insights: string[];
  totalPredictedRevenue: number;
  totalPredictedOrders: number;
  trend: 'up' | 'down' | 'stable';
}

export interface WasteRiskItem {
  id: string;
  name: string;
  risk: 'critical' | 'high' | 'medium';
  reason: string;
  estimatedLoss: number;
  quantityAtRisk: number;
  unit: string;
  action: string;
}

export interface AIRecommendation {
  type: 'waste' | 'revenue';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  estimatedImpact: number;
  impactLabel: string;
}

export interface WasteRevenueAnalysis {
  period: 'week' | 'month';
  periodLabel: string;
  daysAnalyzed: number;
  generatedAt: string;
  revenue: {
    total: number;
    previousTotal: number;
    changePercent: number;
    profit: number;
    profitMargin: number;
    avgDailyRevenue: number;
    byDay: { date: string; revenue: number; profit: number; orders: number }[];
  };
  waste: {
    currentWasteEstimate: number;
    potentialSavings: number;
    savingsPercent: number;
    overstockValue: number;
    expiryRiskValue: number;
    atRiskItems: WasteRiskItem[];
  };
  timeAnalysis: {
    peakHours: { hour: string; orders: number }[];
    slowHours: { hour: string; orders: number }[];
    bestPerformingDays: { date: string; revenue: number }[];
    slowestDays: { date: string; revenue: number }[];
    hourlyRevenueEstimate: { hour: string; estimatedRevenue: number; orders: number }[];
  };
  categoryInsights: {
    topCategory: string;
    underperformingCategory: string;
    categories: { name: string; value: number }[];
  };
  recommendations: AIRecommendation[];
  summary: {
    projectedRevenueGain: number;
    projectedWasteReduction: number;
    netBenefit: number;
    efficiencyScore: number;
  };
}

export interface SentimentAnalysisReport {
  period: 'week' | 'month';
  periodLabel: string;
  totalFeedback: number;
  averageRating: number;
  automated: true;
  model: string;
  sentimentBreakdown: {
    positive: number;
    neutral: number;
    negative: number;
    positivePercent: number;
    neutralPercent: number;
    negativePercent: number;
  };
  overallSentimentScore: number;
  ratingSentimentAlignment: number;
  byDay: { date: string; score: number; count: number; avgRating: number }[];
  bySource: { source: string; count: number; avgScore: number }[];
  topPositiveThemes: string[];
  topNegativeThemes: string[];
  recentAnalyzed: {
    id: string;
    customerName: string;
    rating: number;
    comment: string;
    sentiment: 'positive' | 'neutral' | 'negative';
    score: number;
    confidence: number;
    createdAt: string;
  }[];
  insights: string[];
  recommendations: string[];
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Staff['role'];
  avatar: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'order' | 'inventory' | 'system' | 'staff';
  read: boolean;
  createdAt: string;
}

export interface PaymentDetails {
  method: 'cash' | 'card' | 'mobile' | 'other';
  amount: number;
  change?: number;
  cardLastFour?: string;
  reference?: string;
}
