import { useState } from 'react';
import {
  Brain,
  TrendingUp,
  Sparkles,
  MessageSquareHeart,
  Recycle,
} from 'lucide-react';
import { SalesForecastPanel } from '@/components/reports/SalesForecastPanel';
import { RecommendationsPanel } from '@/components/reports/RecommendationsPanel';
import { SentimentAnalysisPanel } from '@/components/reports/SentimentAnalysisPanel';
import { WasteRevenueAnalysisPanel } from '@/components/reports/WasteRevenueAnalysisPanel';
import { useLiveOrders } from '@/hooks/useLiveOrders';

type AiTab = 'forecast' | 'recommendations' | 'sentiment' | 'optimizer';

const tabs: { id: AiTab; label: string; icon: typeof Brain; blurb: string }[] = [
  {
    id: 'forecast',
    label: 'Sales Forecast',
    icon: TrendingUp,
    blurb: 'ML demand & revenue prediction',
  },
  {
    id: 'recommendations',
    label: 'Recommendations',
    icon: Sparkles,
    blurb: 'Association rules / Apriori pairs',
  },
  {
    id: 'sentiment',
    label: 'Sentiment',
    icon: MessageSquareHeart,
    blurb: 'NLP review classification',
  },
  {
    id: 'optimizer',
    label: 'Waste & Revenue',
    icon: Recycle,
    blurb: 'AI waste & profit optimizer',
  },
];

export function AIFeatures() {
  const [tab, setTab] = useState<AiTab>('forecast');
  const [period, setPeriod] = useState<'week' | 'month'>('week');
  useLiveOrders();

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
            Four core AI modules — forecasting, recommendations, sentiment, and waste/revenue optimization.
          </p>
        </div>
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
      </div>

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

      <div>
        {tab === 'forecast' && <SalesForecastPanel />}
        {tab === 'recommendations' && <RecommendationsPanel />}
        {tab === 'sentiment' && <SentimentAnalysisPanel period={period} />}
        {tab === 'optimizer' && <WasteRevenueAnalysisPanel period={period} />}
      </div>
    </div>
  );
}
