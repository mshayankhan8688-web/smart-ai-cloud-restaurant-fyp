import { useEffect, useState } from 'react';
import {
  Brain,
  TrendingUp,
  Sparkles,
  MessageSquareHeart,
  Recycle,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { SalesForecastPanel } from '@/components/reports/SalesForecastPanel';
import { RecommendationsPanel } from '@/components/reports/RecommendationsPanel';
import { SentimentAnalysisPanel } from '@/components/reports/SentimentAnalysisPanel';
import { WasteRevenueAnalysisPanel } from '@/components/reports/WasteRevenueAnalysisPanel';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { useLiveOrders } from '@/hooks/useLiveOrders';
import { analyticsApi } from '@/api';
import { formatCurrency } from '@/utils/formatters';
import { useOrderStore } from '@/store/orderStore';

type AiTab = 'forecast' | 'recommendations' | 'sentiment' | 'optimizer';

const tabs: {
  id: AiTab;
  label: string;
  icon: typeof Brain;
  blurb: string;
  how: string;
  does: string;
}[] = [
  {
    id: 'forecast',
    label: 'Sales Forecast',
    icon: TrendingUp,
    blurb: 'ML demand & revenue prediction',
    how: 'Uses historical daily sales (last 30 days) with a weighted moving-average / ensemble model to predict the next 7–14 days.',
    does: 'Shows predicted revenue, predicted orders, trend (up/down/stable), model accuracy %, chart, and AI insights for staffing/prep.',
  },
  {
    id: 'recommendations',
    label: 'Recommendations',
    icon: Sparkles,
    blurb: 'Association rules / Apriori pairs',
    how: 'Scans order baskets and mines item pairs that frequently appear together (Apriori-style support & confidence).',
    does: 'Lists “If customer buys A → suggest B” rules with support/confidence %, plus top POS upsell targets.',
  },
  {
    id: 'sentiment',
    label: 'Sentiment',
    icon: MessageSquareHeart,
    blurb: 'NLP review classification',
    how: 'NLP lexicon engine reads customer review text + ratings and labels each as positive, neutral, or negative.',
    does: 'Shows overall sentiment score, % breakdown, themes, recent classified reviews, and action recommendations.',
  },
  {
    id: 'optimizer',
    label: 'Waste & Revenue',
    icon: Recycle,
    blurb: 'AI waste & profit optimizer',
    how: 'Combines inventory stock/expiry, sales trends, and peak hours to estimate waste risk and revenue opportunities.',
    does: 'Shows waste estimate, savings potential, efficiency score, at-risk items, and prioritized AI action recommendations.',
  },
];

interface LiveSnapshot {
  forecastRevenue?: number;
  forecastOrders?: number;
  forecastAccuracy?: number;
  forecastTrend?: string;
  sentimentScore?: number;
  positivePercent?: number;
  totalReviews?: number;
  wasteEstimate?: number;
  savingsPotential?: number;
  efficiencyScore?: number;
  ruleCount?: number;
  loading: boolean;
  error?: string;
}

export function AIFeatures() {
  const [tab, setTab] = useState<AiTab>('forecast');
  const [period, setPeriod] = useState<'week' | 'month'>('week');
  const [refreshKey, setRefreshKey] = useState(0);
  const [snapshot, setSnapshot] = useState<LiveSnapshot>({ loading: true });
  const orders = useOrderStore((s) => s.orders);
  useLiveOrders();

  useEffect(() => {
    let cancelled = false;
    async function loadSnapshot() {
      setSnapshot((s) => ({ ...s, loading: true, error: undefined }));
      try {
        const [forecast, sentiment, waste] = await Promise.all([
          analyticsApi.getForecast(7),
          analyticsApi.getSentimentAnalysis(period),
          analyticsApi.getWasteRevenueAnalysis(period),
        ]);
        if (cancelled) return;

        const baskets = orders
          .filter((o) => o.status !== 'cancelled')
          .filter((o) => o.items.filter((i) => i.status !== 'cancelled').length >= 2).length;

        setSnapshot({
          loading: false,
          forecastRevenue: forecast.totalPredictedRevenue,
          forecastOrders: forecast.totalPredictedOrders,
          forecastAccuracy: forecast.accuracy,
          forecastTrend: forecast.trend,
          sentimentScore: sentiment.overallSentimentScore,
          positivePercent: sentiment.sentimentBreakdown.positivePercent,
          totalReviews: sentiment.totalFeedback,
          wasteEstimate: waste.waste.currentWasteEstimate,
          savingsPotential: waste.waste.potentialSavings,
          efficiencyScore: waste.summary.efficiencyScore,
          ruleCount: baskets,
        });
      } catch (err) {
        if (cancelled) return;
        setSnapshot({
          loading: false,
          error: err instanceof Error ? err.message : 'Failed to load AI results',
        });
      }
    }
    void loadSnapshot();
    return () => {
      cancelled = true;
    };
  }, [period, refreshKey, orders.length]);

  const active = tabs.find((t) => t.id === tab)!;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-primary-600 font-medium mb-1 flex items-center gap-1.5">
            <Brain size={14} /> Admin only
          </p>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">
            AI Features
          </h1>
          <p className="text-sm text-secondary-500 mt-1">
            Live results from all four AI modules — click a module to explore charts and details.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(tab === 'sentiment' || tab === 'optimizer') && (
            <div className="flex gap-1 bg-secondary-100 dark:bg-secondary-800 rounded-lg p-1">
              {(['week', 'month'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    period === p
                      ? 'bg-white dark:bg-secondary-700 shadow-sm text-secondary-900 dark:text-secondary-100'
                      : 'text-secondary-500'
                  }`}
                >
                  {p === 'week' ? 'This Week' : 'This Month'}
                </button>
              ))}
            </div>
          )}
          <Button
            variant="outline"
            size="sm"
            icon={<RefreshCw size={14} />}
            onClick={() => setRefreshKey((k) => k + 1)}
          >
            Refresh AI
          </Button>
        </div>
      </div>

      {/* Live result fields for all 4 modules */}
      <Card padding="md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-secondary-900 dark:text-secondary-100 flex items-center gap-2">
            <CheckCircle2 size={18} className="text-green-600" />
            Live AI results (all modules)
          </h2>
          {snapshot.loading && <Spinner size="sm" />}
        </div>

        {snapshot.error ? (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-sm">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-medium">AI APIs not reachable</p>
              <p className="text-xs mt-1 opacity-90">{snapshot.error}</p>
              <p className="text-xs mt-1 opacity-80">
                Ensure Railway backend is online, then click Refresh AI.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => setTab('forecast')}
              className="text-left p-3 rounded-xl border border-secondary-200 dark:border-secondary-700 hover:border-primary-400 transition-colors"
            >
              <p className="text-[11px] uppercase tracking-wide text-secondary-500">1. Forecast</p>
              <p className="text-lg font-bold text-primary-600 mt-1">
                {snapshot.forecastRevenue != null ? formatCurrency(snapshot.forecastRevenue) : '—'}
              </p>
              <p className="text-xs text-secondary-500 mt-1">
                {snapshot.forecastOrders ?? '—'} orders · {snapshot.forecastAccuracy ?? '—'}% accuracy ·{' '}
                {snapshot.forecastTrend ?? '—'}
              </p>
            </button>
            <button
              type="button"
              onClick={() => setTab('recommendations')}
              className="text-left p-3 rounded-xl border border-secondary-200 dark:border-secondary-700 hover:border-primary-400 transition-colors"
            >
              <p className="text-[11px] uppercase tracking-wide text-secondary-500">2. Recommendations</p>
              <p className="text-lg font-bold text-amber-600 mt-1">
                {snapshot.ruleCount != null ? `${snapshot.ruleCount} baskets` : '—'}
              </p>
              <p className="text-xs text-secondary-500 mt-1">Open tab for pair rules & upsells</p>
            </button>
            <button
              type="button"
              onClick={() => setTab('sentiment')}
              className="text-left p-3 rounded-xl border border-secondary-200 dark:border-secondary-700 hover:border-primary-400 transition-colors"
            >
              <p className="text-[11px] uppercase tracking-wide text-secondary-500">3. Sentiment</p>
              <p className="text-lg font-bold text-blue-600 mt-1">
                {snapshot.sentimentScore != null ? `${snapshot.sentimentScore}/100` : '—'}
              </p>
              <p className="text-xs text-secondary-500 mt-1">
                {snapshot.positivePercent ?? '—'}% positive · {snapshot.totalReviews ?? '—'} reviews
              </p>
            </button>
            <button
              type="button"
              onClick={() => setTab('optimizer')}
              className="text-left p-3 rounded-xl border border-secondary-200 dark:border-secondary-700 hover:border-primary-400 transition-colors"
            >
              <p className="text-[11px] uppercase tracking-wide text-secondary-500">4. Waste & Revenue</p>
              <p className="text-lg font-bold text-green-600 mt-1">
                {snapshot.efficiencyScore != null ? `${snapshot.efficiencyScore}%` : '—'}
              </p>
              <p className="text-xs text-secondary-500 mt-1">
                Waste {snapshot.wasteEstimate != null ? formatCurrency(snapshot.wasteEstimate) : '—'} · Save{' '}
                {snapshot.savingsPotential != null ? formatCurrency(snapshot.savingsPotential) : '—'}
              </p>
            </button>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {tabs.map(({ id, label, icon: Icon, blurb }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`text-left p-4 rounded-xl border-2 transition-all ${
              tab === id
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                : 'border-secondary-200 dark:border-secondary-700 hover:border-secondary-300 bg-white dark:bg-secondary-800'
            }`}
          >
            <Icon
              size={20}
              className={tab === id ? 'text-primary-600 mb-2' : 'text-secondary-400 mb-2'}
            />
            <p className="text-sm font-semibold text-secondary-900 dark:text-secondary-100">
              {label}
            </p>
            <p className="text-xs text-secondary-500 mt-0.5">{blurb}</p>
          </button>
        ))}
      </div>

      <Card padding="md" className="bg-secondary-50/80 dark:bg-secondary-900/40">
        <h3 className="font-semibold text-secondary-900 dark:text-secondary-100 mb-2">
          What “{active.label}” does
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs uppercase tracking-wide text-secondary-500 mb-1">How it works</p>
            <p className="text-secondary-700 dark:text-secondary-300">{active.how}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-secondary-500 mb-1">What you see (result)</p>
            <p className="text-secondary-700 dark:text-secondary-300">{active.does}</p>
          </div>
        </div>
      </Card>

      <div key={`${tab}-${refreshKey}-${period}`}>
        {tab === 'forecast' && <SalesForecastPanel />}
        {tab === 'recommendations' && <RecommendationsPanel />}
        {tab === 'sentiment' && <SentimentAnalysisPanel period={period} />}
        {tab === 'optimizer' && <WasteRevenueAnalysisPanel period={period} />}
      </div>
    </div>
  );
}
