import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  Line, ComposedChart,
} from 'recharts';
import {
  Recycle, TrendingUp, Clock, AlertTriangle, Sparkles, DollarSign, Leaf, Target,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { analyticsApi } from '@/api';
import { formatCurrency } from '@/utils/formatters';
import type { WasteRevenueAnalysis } from '@/types';

interface Props {
  period: 'week' | 'month';
}

const RISK_VARIANT = {
  critical: 'danger' as const,
  high: 'warning' as const,
  medium: 'info' as const,
};

export function WasteRevenueAnalysisPanel({ period }: Props) {
  const [data, setData] = useState<WasteRevenueAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const result = await analyticsApi.getWasteRevenueAnalysis(period);
        setData(result);
      } catch (err) {
        setData(null);
        setError(err instanceof Error ? err.message : 'Waste analysis failed');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [period]);

  if (loading) {
    return (
      <Card padding="md">
        <div className="flex items-center justify-center h-40">
          <Spinner size="lg" />
        </div>
      </Card>
    );
  }

  if (error || !data) {
    return (
      <Card padding="md">
        <p className="text-sm text-red-600 text-center py-8">{error ?? 'No waste/revenue data'}</p>
      </Card>
    );
  }

  const wasteVsSavings = [
    { name: 'Current waste risk', value: data.waste.currentWasteEstimate, fill: '#ef4444' },
    { name: 'AI savings potential', value: data.waste.potentialSavings, fill: '#16a34a' },
    { name: 'Revenue uplift', value: data.summary.projectedRevenueGain, fill: '#d97706' },
  ];

  return (
    <Card
      padding="md"
      className="border-green-200/50 dark:border-green-900/30 bg-gradient-to-br from-green-50/30 via-white to-primary-50/20 dark:from-green-950/10 dark:via-secondary-800 dark:to-primary-950/10"
    >
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-6">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-green-600 to-emerald-700 flex items-center justify-center shadow-lg">
            <Recycle size={24} className="text-white" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-secondary-900 dark:text-secondary-100 flex items-center gap-2">
              AI Waste & Revenue Optimizer
              <Sparkles size={16} className="text-green-600" />
            </h3>
            <p className="text-xs text-secondary-500">
              {data.periodLabel} · {data.daysAnalyzed} days · Django + Pandas
            </p>
          </div>
        </div>
        <Badge variant="success">
          <Target size={12} className="mr-1" />
          Efficiency score: {data.summary.efficiencyScore}%
        </Badge>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <div className="p-4 rounded-xl bg-white dark:bg-secondary-900/50 border border-secondary-200 dark:border-secondary-700">
          <p className="text-xs text-secondary-400 flex items-center gap-1">
            <DollarSign size={12} /> Period revenue
          </p>
          <p className="text-lg font-bold text-secondary-900 dark:text-secondary-100">
            {formatCurrency(data.revenue.total)}
          </p>
          <p className={`text-xs mt-0.5 ${data.revenue.changePercent >= 0 ? 'text-green-600' : 'text-red-500'}`}>
            {data.revenue.changePercent >= 0 ? '+' : ''}{data.revenue.changePercent}% vs prior period
          </p>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-secondary-900/50 border border-red-200/60 dark:border-red-900/30">
          <p className="text-xs text-secondary-400 flex items-center gap-1">
            <AlertTriangle size={12} /> Waste at risk
          </p>
          <p className="text-lg font-bold text-red-600">{formatCurrency(data.waste.currentWasteEstimate)}</p>
          <p className="text-xs text-secondary-400 mt-0.5">Expiry + overstock</p>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-secondary-900/50 border border-green-200/60 dark:border-green-900/30">
          <p className="text-xs text-secondary-400 flex items-center gap-1">
            <Leaf size={12} /> Waste savings
          </p>
          <p className="text-lg font-bold text-green-600">{formatCurrency(data.waste.potentialSavings)}</p>
          <p className="text-xs text-secondary-400 mt-0.5">{data.waste.savingsPercent}% reducible</p>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-secondary-900/50 border border-primary-200/60 dark:border-primary-900/30">
          <p className="text-xs text-secondary-400 flex items-center gap-1">
            <TrendingUp size={12} /> Net AI benefit
          </p>
          <p className="text-lg font-bold text-primary-700 dark:text-primary-400">
            {formatCurrency(data.summary.netBenefit)}
          </p>
          <p className="text-xs text-secondary-400 mt-0.5">Revenue + waste combined</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div>
          <h4 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-3">
            Revenue & profit by day ({data.periodLabel})
          </h4>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data.revenue.byDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d4" />
                <XAxis dataKey="date" tick={{ fontSize: 9 }} tickFormatter={(v) => String(v).split(',')[0]} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                <Legend />
                <Bar dataKey="revenue" fill="#d97706" name="Revenue" radius={[3, 3, 0, 0]} />
                <Line type="monotone" dataKey="profit" stroke="#16a34a" strokeWidth={2} name="Profit" dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-3 flex items-center gap-2">
            <Clock size={14} /> Revenue by time of day
          </h4>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.timeAnalysis.hourlyRevenueEstimate.slice(0, 10)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d4" />
                <XAxis dataKey="hour" tick={{ fontSize: 9 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                <Bar dataKey="estimatedRevenue" fill="#059669" name="Est. revenue" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            <span className="text-xs text-secondary-500">Peak:</span>
            {data.timeAnalysis.peakHours.map((h) => (
              <Badge key={h.hour} variant="success" size="sm">{h.hour}</Badge>
            ))}
            <span className="text-xs text-secondary-500 ml-2">Slow:</span>
            {data.timeAnalysis.slowHours.map((h) => (
              <Badge key={h.hour} variant="warning" size="sm">{h.hour}</Badge>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div>
          <h4 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-3">
            Waste vs savings opportunity
          </h4>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wasteVsSavings} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 9 }} width={110} />
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-2">
          <h4 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-3">
            High-risk inventory (waste prevention)
          </h4>
          {data.waste.atRiskItems.length === 0 ? (
            <p className="text-sm text-secondary-400 py-4">No high-risk items detected for this period.</p>
          ) : (
            <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
              {data.waste.atRiskItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 p-3 rounded-xl bg-white dark:bg-secondary-900/40 border border-secondary-100 dark:border-secondary-700 text-sm"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-secondary-900 dark:text-secondary-100">{item.name}</span>
                      <Badge variant={RISK_VARIANT[item.risk]} size="sm">{item.risk}</Badge>
                    </div>
                    <p className="text-xs text-secondary-500 mt-0.5">{item.reason}</p>
                    <p className="text-xs text-green-700 dark:text-green-400 mt-1">→ {item.action}</p>
                  </div>
                  <span className="text-red-600 font-semibold shrink-0 text-xs">
                    −{formatCurrency(item.estimatedLoss)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-3 flex items-center gap-2">
          <Sparkles size={14} className="text-primary-500" />
          AI recommendations for this period
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {data.recommendations.map((rec, i) => (
            <div
              key={i}
              className={`p-4 rounded-xl border ${
                rec.type === 'waste'
                  ? 'bg-green-50/50 dark:bg-green-950/20 border-green-200 dark:border-green-900/40'
                  : 'bg-primary-50/50 dark:bg-primary-950/20 border-primary-200 dark:border-primary-900/40'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-1">
                <p className="text-sm font-semibold text-secondary-900 dark:text-secondary-100">{rec.title}</p>
                <Badge variant={rec.priority === 'high' ? 'danger' : 'warning'} size="sm">
                  {rec.priority}
                </Badge>
              </div>
              <p className="text-xs text-secondary-600 dark:text-secondary-400 mb-2">{rec.description}</p>
              <p className="text-xs font-semibold text-primary-700 dark:text-primary-400">{rec.impactLabel}</p>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
