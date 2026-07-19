export interface InventorySnapshot {
  id: string;
  name: string;
  category: string;
  unit: string;
  quantity: number;
  minQuantity: number;
  maxQuantity: number;
  costPerUnit: number;
  expiryDate?: string;
}

export interface SalesSnapshot {
  date: string;
  revenue: number;
  orders: number;
  profit: number;
}

export interface HourlyOrders {
  hour: string;
  orders: number;
}

export interface CategoryRevenue {
  name: string;
  value: number;
}

export interface TopItem {
  name: string;
  quantity: number;
  revenue: number;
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

export interface RevenueTimeSlot {
  label: string;
  revenue: number;
  orders: number;
  avgOrderValue: number;
  trend: 'up' | 'down' | 'stable';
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
    peakHours: HourlyOrders[];
    slowHours: HourlyOrders[];
    bestPerformingDays: { date: string; revenue: number }[];
    slowestDays: { date: string; revenue: number }[];
    hourlyRevenueEstimate: { hour: string; estimatedRevenue: number; orders: number }[];
  };
  categoryInsights: {
    topCategory: string;
    underperformingCategory: string;
    categories: CategoryRevenue[];
  };
  recommendations: AIRecommendation[];
  summary: {
    projectedRevenueGain: number;
    projectedWasteReduction: number;
    netBenefit: number;
    efficiencyScore: number;
  };
}

function daysUntilExpiry(expiryDate?: string): number | null {
  if (!expiryDate) return null;
  const exp = new Date(expiryDate);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  exp.setHours(0, 0, 0, 0);
  return Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function analyzeWaste(inventory: InventorySnapshot[]): WasteRevenueAnalysis['waste'] {
  const atRiskItems: WasteRiskItem[] = [];
  let overstockValue = 0;
  let expiryRiskValue = 0;

  for (const item of inventory) {
    const stockValue = item.quantity * item.costPerUnit;
    const optimal = (item.minQuantity + item.maxQuantity) / 2;
    const excess = Math.max(0, item.quantity - optimal * 1.1);

    if (excess > 0) {
      const loss = excess * item.costPerUnit * 0.35;
      overstockValue += loss;
      if (loss > 15) {
        atRiskItems.push({
          id: item.id,
          name: item.name,
          risk: excess > optimal * 0.5 ? 'high' : 'medium',
          reason: `Overstocked (${item.quantity} ${item.unit} vs optimal ~${Math.round(optimal)} ${item.unit})`,
          estimatedLoss: Math.round(loss * 100) / 100,
          quantityAtRisk: Math.round(excess * 10) / 10,
          unit: item.unit,
          action: `Reduce next order by ${Math.round(excess)} ${item.unit}; use in daily specials`,
        });
      }
    }

    const daysLeft = daysUntilExpiry(item.expiryDate);
    if (daysLeft !== null && daysLeft <= 5 && daysLeft >= 0) {
      const riskRatio = daysLeft <= 2 ? 0.55 : daysLeft <= 4 ? 0.35 : 0.2;
      const loss = item.quantity * item.costPerUnit * riskRatio;
      expiryRiskValue += loss;
      atRiskItems.push({
        id: item.id,
        name: item.name,
        risk: daysLeft <= 2 ? 'critical' : 'high',
        reason: `Expires in ${daysLeft} day(s) — ${item.quantity} ${item.unit} at risk`,
        estimatedLoss: Math.round(loss * 100) / 100,
        quantityAtRisk: item.quantity,
        unit: item.unit,
        action: daysLeft <= 2
          ? 'Feature in chef special or 20% off today'
          : 'Prioritize in kitchen prep and lunch combos',
      });
    } else if (daysLeft !== null && daysLeft < 0) {
      const loss = item.quantity * item.costPerUnit * 0.9;
      expiryRiskValue += loss;
      atRiskItems.push({
        id: item.id,
        name: item.name,
        risk: 'critical',
        reason: 'Past expiry date — dispose and audit stock',
        estimatedLoss: Math.round(loss * 100) / 100,
        quantityAtRisk: item.quantity,
        unit: item.unit,
        action: 'Remove from inventory immediately; adjust par levels',
      });
    }
  }

  atRiskItems.sort((a, b) => b.estimatedLoss - a.estimatedLoss);

  const currentWasteEstimate = Math.round((overstockValue + expiryRiskValue) * 100) / 100;
  const potentialSavings = Math.round(currentWasteEstimate * 0.72 * 100) / 100;
  const savingsPercent = currentWasteEstimate > 0
    ? Math.round((potentialSavings / currentWasteEstimate) * 100)
    : 0;

  return {
    currentWasteEstimate,
    potentialSavings,
    savingsPercent,
    overstockValue: Math.round(overstockValue * 100) / 100,
    expiryRiskValue: Math.round(expiryRiskValue * 100) / 100,
    atRiskItems: atRiskItems.slice(0, 8),
  };
}

function analyzeRevenueByPeriod(
  allSales: SalesSnapshot[],
  periodDays: number
): WasteRevenueAnalysis['revenue'] {
  const current = allSales.slice(-periodDays);
  const previous = allSales.slice(-periodDays * 2, -periodDays);

  const total = current.reduce((s, d) => s + d.revenue, 0);
  const previousTotal = previous.reduce((s, d) => s + d.revenue, 0);
  const profit = current.reduce((s, d) => s + d.profit, 0);
  const changePercent = previousTotal > 0
    ? Math.round(((total - previousTotal) / previousTotal) * 1000) / 10
    : 0;

  return {
    total: Math.round(total * 100) / 100,
    previousTotal: Math.round(previousTotal * 100) / 100,
    changePercent,
    profit: Math.round(profit * 100) / 100,
    profitMargin: total > 0 ? Math.round((profit / total) * 1000) / 10 : 0,
    avgDailyRevenue: Math.round((total / periodDays) * 100) / 100,
    byDay: current.map((d) => ({
      date: d.date,
      revenue: d.revenue,
      profit: d.profit,
      orders: d.orders,
    })),
  };
}

function analyzeTimePatterns(
  sales: SalesSnapshot[],
  hourly: HourlyOrders[],
  periodDays: number
): WasteRevenueAnalysis['timeAnalysis'] {
  const sorted = [...sales].sort((a, b) => b.revenue - a.revenue);
  const avgRevenue = sales.reduce((s, d) => s + d.revenue, 0) / Math.max(sales.length, 1);

  const bestPerformingDays = sorted.slice(0, 3).map((d) => ({ date: d.date, revenue: d.revenue }));
  const slowestDays = [...sales].sort((a, b) => a.revenue - b.revenue).slice(0, 3).map((d) => ({
    date: d.date,
    revenue: d.revenue,
  }));

  const sortedHours = [...hourly].sort((a, b) => b.orders - a.orders);
  const avgOrders = hourly.reduce((s, h) => s + h.orders, 0) / hourly.length;
  const peakHours = sortedHours.filter((h) => h.orders >= avgOrders * 1.15).slice(0, 4);
  const slowHours = [...hourly]
    .filter((h) => h.orders < avgOrders * 0.6 && h.orders > 0)
    .sort((a, b) => a.orders - b.orders)
    .slice(0, 4);

  const periodRevenue = sales.reduce((s, d) => s + d.revenue, 0);
  const totalHourlyOrders = hourly.reduce((s, h) => s + h.orders, 0);

  const hourlyRevenueEstimate = hourly.map((h) => {
    const share = totalHourlyOrders > 0 ? h.orders / totalHourlyOrders : 0;
    const estimatedRevenue = Math.round(periodRevenue * share * 100) / 100;
    return {
      hour: h.hour,
      estimatedRevenue,
      orders: Math.round(h.orders * (periodDays / 7)),
    };
  });

  return {
    peakHours,
    slowHours,
    bestPerformingDays,
    slowestDays,
    hourlyRevenueEstimate: hourlyRevenueEstimate.sort((a, b) => b.estimatedRevenue - a.estimatedRevenue),
  };
}

function buildRecommendations(
  waste: WasteRevenueAnalysis['waste'],
  revenue: WasteRevenueAnalysis['revenue'],
  timeAnalysis: WasteRevenueAnalysis['timeAnalysis'],
  categories: CategoryRevenue[],
  topItems: TopItem[],
  period: 'week' | 'month'
): AIRecommendation[] {
  const recs: AIRecommendation[] = [];

  for (const item of waste.atRiskItems.filter((i) => i.risk === 'critical' || i.risk === 'high').slice(0, 3)) {
    recs.push({
      type: 'waste',
      priority: item.risk === 'critical' ? 'high' : 'medium',
      title: `Reduce waste: ${item.name}`,
      description: item.action,
      estimatedImpact: item.estimatedLoss * 0.7,
      impactLabel: `Save ~$${(item.estimatedLoss * 0.7).toFixed(0)}`,
    });
  }

  if (timeAnalysis.slowHours.length > 0) {
    const slow = timeAnalysis.slowHours[0];
    const uplift = revenue.avgDailyRevenue * 0.08 * (period === 'week' ? 7 : 30);
    recs.push({
      type: 'revenue',
      priority: 'high',
      title: `Boost slow period: ${slow.hour}`,
      description: `Only ${slow.orders} orders at ${slow.hour}. Run a limited-time combo or happy-hour promo to fill seats.`,
      estimatedImpact: Math.round(uplift),
      impactLabel: `+~$${Math.round(uplift)} / period`,
    });
  }

  if (timeAnalysis.peakHours.length > 0) {
    const peak = timeAnalysis.peakHours[0];
    const uplift = revenue.avgDailyRevenue * 0.05 * (period === 'week' ? 7 : 30);
    recs.push({
      type: 'revenue',
      priority: 'medium',
      title: `Maximize peak: ${peak.hour}`,
      description: `${peak.orders} orders at peak. Upsell desserts and premium drinks; ensure full staffing.`,
      estimatedImpact: Math.round(uplift),
      impactLabel: `+~$${Math.round(uplift)} / period`,
    });
  }

  if (categories.length > 0 && topItems.length > 0) {
    const top = categories[0];
    const topItem = topItems[0];
    const uplift = top.value * 0.06;
    recs.push({
      type: 'revenue',
      priority: 'medium',
      title: `Push high-margin category: ${top.name}`,
      description: `Bundle ${topItem.name} with ${top.name} items on slow days to lift average ticket size.`,
      estimatedImpact: Math.round(uplift),
      impactLabel: `+~$${Math.round(uplift)} / period`,
    });
  }

  if (waste.overstockValue > 50) {
    recs.push({
      type: 'waste',
      priority: 'medium',
      title: 'Right-size inventory orders',
      description: 'AI detected excess stock above optimal par levels. Align restock quantities with 7-day sales velocity.',
      estimatedImpact: waste.overstockValue * 0.5,
      impactLabel: `Save ~$${Math.round(waste.overstockValue * 0.5)}`,
    });
  }

  if (revenue.changePercent < 0) {
    recs.push({
      type: 'revenue',
      priority: 'high',
      title: 'Revenue declined vs previous period',
      description: `Revenue is ${Math.abs(revenue.changePercent)}% lower than the prior ${period === 'week' ? 'week' : 'month'}. Focus marketing on best days: ${timeAnalysis.bestPerformingDays.map((d) => d.date.split(',')[0]).join(', ')}.`,
      estimatedImpact: revenue.previousTotal * 0.05,
      impactLabel: `Recover ~$${Math.round(revenue.previousTotal * 0.05)}`,
    });
  }

  return recs.sort((a, b) => {
    const p = { high: 0, medium: 1, low: 2 };
    return p[a.priority] - p[b.priority];
  });
}

export function generateWasteRevenueAnalysis(input: {
  period: 'week' | 'month';
  sales: SalesSnapshot[];
  inventory: InventorySnapshot[];
  hourlyOrders: HourlyOrders[];
  categories: CategoryRevenue[];
  topItems: TopItem[];
}): WasteRevenueAnalysis {
  const periodDays = input.period === 'month' ? 30 : 7;
  const periodLabel = input.period === 'month' ? 'Last 30 Days' : 'Last 7 Days';

  const waste = analyzeWaste(input.inventory);
  const revenue = analyzeRevenueByPeriod(input.sales, periodDays);
  const timeAnalysis = analyzeTimePatterns(
    revenue.byDay,
    input.hourlyOrders,
    periodDays
  );

  const sortedCategories = [...input.categories].sort((a, b) => b.value - a.value);
  const categoryInsights = {
    topCategory: sortedCategories[0]?.name ?? 'N/A',
    underperformingCategory: sortedCategories[sortedCategories.length - 1]?.name ?? 'N/A',
    categories: sortedCategories,
  };

  const recommendations = buildRecommendations(
    waste,
    revenue,
    timeAnalysis,
    input.categories,
    input.topItems,
    input.period
  );

  const projectedRevenueGain = recommendations
    .filter((r) => r.type === 'revenue')
    .reduce((s, r) => s + r.estimatedImpact, 0);
  const projectedWasteReduction = recommendations
    .filter((r) => r.type === 'waste')
    .reduce((s, r) => s + r.estimatedImpact, 0);

  const efficiencyScore = Math.min(
    98,
    Math.round(
      62 +
        Math.min(revenue.profitMargin, 35) * 0.5 +
        waste.savingsPercent * 0.25 +
        Math.max(0, revenue.changePercent) * 0.3
    )
  );

  return {
    period: input.period,
    periodLabel,
    daysAnalyzed: periodDays,
    generatedAt: new Date().toISOString(),
    revenue,
    waste,
    timeAnalysis,
    categoryInsights,
    recommendations,
    summary: {
      projectedRevenueGain: Math.round(projectedRevenueGain),
      projectedWasteReduction: Math.round(projectedWasteReduction),
      netBenefit: Math.round(projectedRevenueGain + projectedWasteReduction),
      efficiencyScore,
    },
  };
}
