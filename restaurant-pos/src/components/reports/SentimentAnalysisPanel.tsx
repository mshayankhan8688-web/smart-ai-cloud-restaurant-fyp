import { useEffect, useState } from 'react';
import {
  PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts';
import { MessageSquareHeart, Sparkles, ThumbsUp, ThumbsDown, Minus, Bot } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { analyticsApi } from '@/api';
import type { SentimentAnalysisReport } from '@/types';

interface Props {
  period: 'week' | 'month';
}

const SENTIMENT_COLORS = {
  positive: '#16a34a',
  neutral: '#f59e0b',
  negative: '#ef4444',
};

const SENTIMENT_ICON = {
  positive: ThumbsUp,
  neutral: Minus,
  negative: ThumbsDown,
};

export function SentimentAnalysisPanel({ period }: Props) {
  const [data, setData] = useState<SentimentAnalysisReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        setData(await analyticsApi.getSentimentAnalysis(period));
      } catch (err) {
        setData(null);
        setError(err instanceof Error ? err.message : 'Sentiment analysis failed');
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

  if (error) {
    return (
      <Card padding="md">
        <p className="text-sm text-red-600 text-center py-8">{error}</p>
      </Card>
    );
  }

  if (!data || data.totalFeedback === 0) {
    return (
      <Card padding="md">
        <p className="text-sm text-secondary-500 text-center py-8">No customer feedback for this period.</p>
      </Card>
    );
  }

  const pieData = [
    { name: 'Positive', value: data.sentimentBreakdown.positive, color: SENTIMENT_COLORS.positive },
    { name: 'Neutral', value: data.sentimentBreakdown.neutral, color: SENTIMENT_COLORS.neutral },
    { name: 'Negative', value: data.sentimentBreakdown.negative, color: SENTIMENT_COLORS.negative },
  ];

  return (
    <Card
      padding="md"
      className="border-blue-200/50 dark:border-blue-900/30 bg-gradient-to-br from-blue-50/30 via-white to-purple-50/20 dark:from-blue-950/10 dark:via-secondary-800 dark:to-purple-950/10"
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-lg">
            <MessageSquareHeart size={24} className="text-white" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-secondary-900 dark:text-secondary-100 flex items-center gap-2">
              Automated Sentiment Analysis
              <Bot size={16} className="text-blue-600" />
            </h3>
            <p className="text-xs text-secondary-500">
              {data.periodLabel} · Pandas Sentiment Engine · Django API
            </p>
          </div>
        </div>
        <Badge variant="info">
          <Sparkles size={12} className="mr-1" />
          Auto-analyzed · {data.totalFeedback} reviews
        </Badge>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <div className="p-4 rounded-xl bg-white dark:bg-secondary-900/50 border border-secondary-200 dark:border-secondary-700">
          <p className="text-xs text-secondary-400">Sentiment score</p>
          <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">{data.overallSentimentScore}/100</p>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-secondary-900/50 border border-secondary-200 dark:border-secondary-700">
          <p className="text-xs text-secondary-400">Avg rating</p>
          <p className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">{data.averageRating}/5</p>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-secondary-900/50 border border-green-200/60 dark:border-green-900/30">
          <p className="text-xs text-secondary-400">Positive</p>
          <p className="text-2xl font-bold text-green-600">{data.sentimentBreakdown.positivePercent}%</p>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-secondary-900/50 border border-secondary-200 dark:border-secondary-700">
          <p className="text-xs text-secondary-400">AI alignment</p>
          <p className="text-2xl font-bold text-purple-600">{data.ratingSentimentAlignment}%</p>
          <p className="text-[10px] text-secondary-400">Text ↔ stars match</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div>
          <h4 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-3">
            Sentiment distribution
          </h4>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3}>
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-3">
            Sentiment trend by day
          </h4>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.byDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8e0d4" />
                <XAxis dataKey="date" tick={{ fontSize: 9 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2} name="Sentiment score" dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="p-4 rounded-xl bg-green-50/50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/40">
          <p className="text-xs font-semibold text-green-800 dark:text-green-400 mb-2">Positive themes</p>
          <div className="flex flex-wrap gap-2">
            {data.topPositiveThemes.map((t) => (
              <Badge key={t} variant="success" size="sm">{t}</Badge>
            ))}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-red-50/50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40">
          <p className="text-xs font-semibold text-red-800 dark:text-red-400 mb-2">Negative themes</p>
          <div className="flex flex-wrap gap-2">
            {data.topNegativeThemes.length > 0 ? (
              data.topNegativeThemes.map((t) => (
                <Badge key={t} variant="danger" size="sm">{t}</Badge>
              ))
            ) : (
              <span className="text-xs text-secondary-400">No major negative themes</span>
            )}
          </div>
        </div>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-3">
          Recently analyzed feedback (automated)
        </h4>
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {data.recentAnalyzed.map((fb) => {
            const Icon = SENTIMENT_ICON[fb.sentiment];
            const color =
              fb.sentiment === 'positive' ? 'text-green-600' :
              fb.sentiment === 'negative' ? 'text-red-500' : 'text-amber-500';
            return (
              <div
                key={fb.id}
                className="flex gap-3 p-3 rounded-xl bg-white dark:bg-secondary-900/40 border border-secondary-100 dark:border-secondary-700"
              >
                <Icon size={18} className={`shrink-0 mt-0.5 ${color}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-secondary-900 dark:text-secondary-100">
                      {fb.customerName}
                    </span>
                    <span className="text-xs text-amber-500">{'★'.repeat(fb.rating)}</span>
                    <Badge
                      variant={fb.sentiment === 'positive' ? 'success' : fb.sentiment === 'negative' ? 'danger' : 'warning'}
                      size="sm"
                    >
                      {fb.sentiment} · {fb.score}
                    </Badge>
                    <span className="text-[10px] text-secondary-400">{fb.confidence}% conf.</span>
                  </div>
                  <p className="text-xs text-secondary-600 dark:text-secondary-400 mt-1 line-clamp-2">
                    {fb.comment}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 p-4 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/40">
        <p className="text-xs font-semibold text-blue-800 dark:text-blue-300 mb-2">AI insights</p>
        <ul className="space-y-1">
          {data.insights.map((insight, i) => (
            <li key={i} className="text-xs text-secondary-600 dark:text-secondary-400">
              • {insight.replace(/\*\*/g, '')}
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
