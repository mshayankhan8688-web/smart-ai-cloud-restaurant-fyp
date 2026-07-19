import { useEffect, useState } from 'react';
import {
  Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Legend, Area, ComposedChart, Bar, BarChart,
} from 'recharts';
import { Brain, TrendingUp, TrendingDown, Minus, Sparkles, Target } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { analyticsApi } from '@/api';
import { formatCurrency } from '@/utils/formatters';
import type { SalesForecastResult } from '@/types';

function InsightText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <p className="text-sm text-secondary-600 dark:text-secondary-400">
      {parts.map((part, i) =>
        part.startsWith('**') && part.endsWith('**') ? (
          <strong key={i} className="text-secondary-900 dark:text-secondary-100">
            {part.slice(2, -2)}
          </strong>
        ) : (
          part
        )
      )}
    </p>
  );
}

export function SalesForecastPanel() {
  const [forecast, setForecast] = useState<SalesForecastResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [days, setDays] = useState<7 | 14>(7);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await analyticsApi.getForecast(days);
        setForecast(data);
      } catch (err) {
        setForecast(null);
        setError(err instanceof Error ? err.message : 'Forecast failed');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [days]);

  if (loading) {
    return (
      <Card padding="md">
        <div className="flex items-center justify-center h-48">
          <Spinner size="lg" />
        </div>
      </Card>
    );
  }

  if (error || !forecast) {
    return (
      <Card padding="md">
        <p className="text-sm text-red-600 text-center py-8">
          {error ?? 'No forecast data'} — check API /analytics/forecast
        </p>
      </Card>
    );
  }

  const chartData = [
    ...forecast.historical.slice(-14).map((d) => ({
      date: d.date.split(',')[0],
      actual: d.revenue,
      forecast: null as number | null,
    })),
    ...forecast.forecast.map((d) => ({
      date: d.date.split(',')[0],
      actual: null as number | null,
      forecast: d.predictedRevenue,
      low: d.confidenceLow,
      high: d.confidenceHigh,
    })),
  ];

  const backtestChart = forecast.backtest.map((b) => ({
    date: b.date.split(',')[0],
    actual: b.actual,
    predicted: b.predicted,
  }));

  const TrendIcon =
    forecast.trend === 'up' ? TrendingUp : forecast.trend === 'down' ? TrendingDown : Minus;

  const trendColor =
    forecast.trend === 'up' ? 'text-green-600' : forecast.trend === 'down' ? 'text-red-500' : 'text-secondary-500';

  return (
    <div className="space-y-6">
      <Card padding="md" className="border-primary-200/60 dark:border-primary-800/40 bg-gradient-to-br from-primary-50/50 to-white dark:from-primary-950/20 dark:to-secondary-800">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/25">
              <Brain size={24} className="text-white" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-secondary-900 dark:text-secondary-100 flex items-center gap-2">
                AI Sales Forecast
                <Sparkles size={16} className="text-primary-500" />
              </h3>
            <p className="text-xs text-secondary-500 mt-0.5">{forecast.model}</p>
            <p className="text-xs text-primary-600 dark:text-primary-400">Powered by Django + Pandas</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1 bg-secondary-100 dark:bg-secondary-900 rounded-lg p-1">
              {([7, 14] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setDays(d)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    days === d ? 'bg-white dark:bg-secondary-700 shadow-sm' : 'text-secondary-500'
                  }`}
                >
                  {d} days
                </button>
              ))}
            </div>
            <Badge variant={forecast.accuracy >= 80 ? 'success' : 'warning'} size="sm">
              <Target size={12} className="mr-1" />
              {forecast.accuracy}% accuracy
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="p-4 rounded-xl bg-white dark:bg-secondary-900/50 border border-secondary-200 dark:border-secondary-700">
            <p className="text-xs text-secondary-400 mb-1">Predicted Revenue ({days}d)</p>
            <p className="text-xl font-bold text-primary-700 dark:text-primary-400">
              {formatCurrency(forecast.totalPredictedRevenue)}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-secondary-900/50 border border-secondary-200 dark:border-secondary-700">
            <p className="text-xs text-secondary-400 mb-1">Predicted Orders</p>
            <p className="text-xl font-bold text-secondary-900 dark:text-secondary-100">
              {forecast.totalPredictedOrders}
            </p>
            <p className="text-xs text-secondary-400 mt-0.5">{forecast.ordersAccuracy}% accuracy</p>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-secondary-900/50 border border-secondary-200 dark:border-secondary-700">
            <p className="text-xs text-secondary-400 mb-1">Trend</p>
            <p className={`text-xl font-bold capitalize flex items-center gap-2 ${trendColor}`}>
              <TrendIcon size={22} />
              {forecast.trend}
            </p>
          </div>
        </div>

        <div className="h-72 mb-4">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d4" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v}`} />
              <Tooltip formatter={(v) => (v != null ? formatCurrency(Number(v)) : '—')} />
              <Legend />
              <Area
                type="monotone"
                dataKey="low"
                stroke="none"
                fill="transparent"
                connectNulls
                legendType="none"
              />
              <Area
                type="monotone"
                dataKey="high"
                stroke="none"
                fill="#fde68a"
                fillOpacity={0.35}
                name="Confidence band"
                connectNulls
              />
              <Line
                type="monotone"
                dataKey="actual"
                stroke="#475569"
                strokeWidth={2}
                dot={{ r: 3 }}
                name="Actual sales"
                connectNulls
              />
              <Line
                type="monotone"
                dataKey="forecast"
                stroke="#d97706"
                strokeWidth={2.5}
                strokeDasharray="6 4"
                dot={{ r: 4, fill: '#d97706' }}
                name="AI forecast"
                connectNulls
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-3">
              Model validation (last {forecast.backtest.length} days)
            </h4>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={backtestChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d4" />
                  <XAxis dataKey="date" tick={{ fontSize: 9 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                  <Legend />
                  <Bar dataKey="actual" fill="#64748b" name="Actual" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="predicted" fill="#d97706" name="AI predicted" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-3">
              AI insights
            </h4>
            <ul className="space-y-3">
              {forecast.insights.map((insight, i) => (
                <li
                  key={i}
                  className="flex gap-2 p-3 rounded-xl bg-white/80 dark:bg-secondary-900/40 border border-secondary-100 dark:border-secondary-700"
                >
                  <Sparkles size={14} className="text-primary-500 shrink-0 mt-0.5" />
                  <InsightText text={insight} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
