export interface FeedbackInput {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  source: string;
  createdAt: string;
}

export interface SentimentResult {
  label: 'positive' | 'neutral' | 'negative';
  score: number;
  confidence: number;
  positiveWords: string[];
  negativeWords: string[];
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

const POSITIVE_LEXICON = [
  'excellent', 'amazing', 'wonderful', 'outstanding', 'perfect', 'love', 'great', 'good',
  'delicious', 'tasty', 'fresh', 'friendly', 'fast', 'best', 'recommend', 'enjoyed',
  'lovely', 'pleasant', 'incredible', 'exceptional', 'beautiful', 'kind', 'spotless',
  'above', 'beyond', 'flavors', 'presentation',
];

const NEGATIVE_LEXICON = [
  'terrible', 'bad', 'slow', 'cold', 'rude', 'wrong', 'disappointed', 'disappointing',
  'stale', 'wait', 'long', 'unhappy', 'average', 'nothing special', 'varies',
  'expected better', 'not happy', 'poor',
];

const THEME_MAP: Record<string, string[]> = {
  'Food quality': ['delicious', 'tasty', 'fresh', 'cold', 'stale', 'flavors', 'ribeye', 'pizza', 'pasta', 'dessert', 'steak'],
  'Service speed': ['fast', 'slow', 'wait', 'quick', 'long'],
  'Staff attitude': ['friendly', 'rude', 'kind', 'staff', 'service', 'hospitality'],
  'Ambiance': ['atmosphere', 'ambiance', 'music', 'spotless', 'restaurant'],
  'Value': ['value', 'price', 'portion', 'money'],
};

function tokenize(text: string): string[] {
  return text.toLowerCase().replace(/[^\w\s]/g, ' ').split(/\s+/).filter(Boolean);
}

export function analyzeSentiment(text: string, rating?: number): SentimentResult {
  const tokens = tokenize(text);
  const positiveWords = POSITIVE_LEXICON.filter((w) => text.toLowerCase().includes(w));
  const negativeWords = NEGATIVE_LEXICON.filter((w) => text.toLowerCase().includes(w));

  let textScore = 50;
  if (positiveWords.length + negativeWords.length > 0) {
    textScore = 50 + ((positiveWords.length - negativeWords.length) / Math.max(positiveWords.length + negativeWords.length, 1)) * 50;
  }

  let ratingScore = 50;
  if (rating !== undefined && rating >= 1 && rating <= 5) {
    ratingScore = ((rating - 1) / 4) * 100;
  }

  const score = Math.round((textScore * 0.55 + ratingScore * 0.45) * 10) / 10;
  const confidence = Math.min(
    98,
    Math.round(65 + Math.min(tokens.length, 12) * 2 + (rating !== undefined ? 15 : 0))
  );

  let label: SentimentResult['label'] = 'neutral';
  if (score >= 65) label = 'positive';
  else if (score <= 40) label = 'negative';

  return {
    label,
    score,
    confidence,
    positiveWords,
    negativeWords,
  };
}

function extractThemes(feedback: FeedbackInput[], sentiment: 'positive' | 'negative'): string[] {
  const themes: Record<string, number> = {};
  for (const fb of feedback) {
    const result = analyzeSentiment(fb.comment, fb.rating);
    if (result.label !== sentiment && sentiment !== 'positive') continue;
    if (sentiment === 'positive' && result.label === 'negative') continue;
    if (sentiment === 'negative' && result.label !== 'negative') continue;

    const lower = fb.comment.toLowerCase();
    for (const [theme, keywords] of Object.entries(THEME_MAP)) {
      if (keywords.some((k) => lower.includes(k))) {
        themes[theme] = (themes[theme] ?? 0) + 1;
      }
    }
  }
  return Object.entries(themes)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([t]) => t);
}

function filterByPeriod(feedback: FeedbackInput[], days: number): FeedbackInput[] {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  cutoff.setHours(0, 0, 0, 0);
  return feedback.filter((f) => new Date(f.createdAt) >= cutoff);
}

export function generateSentimentReport(
  allFeedback: FeedbackInput[],
  period: 'week' | 'month'
): SentimentAnalysisReport {
  const days = period === 'month' ? 30 : 7;
  const periodLabel = period === 'month' ? 'Last 30 Days' : 'Last 7 Days';
  const feedback = filterByPeriod(allFeedback, days);

  const analyzed = feedback.map((fb) => {
    const s = analyzeSentiment(fb.comment, fb.rating);
    return { ...fb, sentiment: s.label, score: s.score, confidence: s.confidence };
  });

  const positive = analyzed.filter((a) => a.sentiment === 'positive').length;
  const neutral = analyzed.filter((a) => a.sentiment === 'neutral').length;
  const negative = analyzed.filter((a) => a.sentiment === 'negative').length;
  const total = analyzed.length || 1;

  const overallSentimentScore = Math.round(
    (analyzed.reduce((s, a) => s + a.score, 0) / total) * 10
  ) / 10;

  const averageRating = Math.round(
    (analyzed.reduce((s, a) => s + a.rating, 0) / total) * 10
  ) / 10;

  const ratingSentimentAlignment = Math.round(
    analyzed.reduce((s, a) => {
      const expected = a.rating >= 4 ? 'positive' : a.rating <= 2 ? 'negative' : 'neutral';
      return s + (a.sentiment === expected ? 1 : a.sentiment === 'neutral' || expected === 'neutral' ? 0.5 : 0);
    }, 0) / total * 100
  );

  const dayMap = new Map<string, { scores: number[]; ratings: number[] }>();
  for (const a of analyzed) {
    const key = new Date(a.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const entry = dayMap.get(key) ?? { scores: [], ratings: [] };
    entry.scores.push(a.score);
    entry.ratings.push(a.rating);
    dayMap.set(key, entry);
  }

  const byDay = [...dayMap.entries()].map(([date, v]) => ({
    date,
    score: Math.round((v.scores.reduce((a, b) => a + b, 0) / v.scores.length) * 10) / 10,
    count: v.scores.length,
    avgRating: Math.round((v.ratings.reduce((a, b) => a + b, 0) / v.ratings.length) * 10) / 10,
  }));

  const sourceMap = new Map<string, { scores: number[]; count: number }>();
  for (const a of analyzed) {
    const entry = sourceMap.get(a.source) ?? { scores: [], count: 0 };
    entry.scores.push(a.score);
    entry.count++;
    sourceMap.set(a.source, entry);
  }

  const bySource = [...sourceMap.entries()].map(([source, v]) => ({
    source,
    count: v.count,
    avgScore: Math.round((v.scores.reduce((a, b) => a + b, 0) / v.scores.length) * 10) / 10,
  }));

  const insights: string[] = [
    `Automated analysis of **${analyzed.length}** reviews for ${periodLabel.toLowerCase()}.`,
    `Overall sentiment score: **${overallSentimentScore}/100** (${positivePercent(positive, total)}% positive).`,
    `Average star rating: **${averageRating}/5** with **${ratingSentimentAlignment}%** text-rating alignment.`,
  ];

  if (negative > 0) {
    insights.push(`**${negative}** negative review(s) detected — prioritize service speed and food temperature fixes.`);
  }
  if (positive / total >= 0.6) {
    insights.push('Customer sentiment is **strong** — leverage positive reviews for marketing.');
  }

  const recommendations: string[] = [];
  if (negative > 0) {
    recommendations.push('Address negative feedback themes in pre-shift briefings.');
  }
  if (analyzed.some((a) => a.comment.toLowerCase().includes('slow') || a.comment.toLowerCase().includes('wait'))) {
    recommendations.push('Add staff during peak hours to reduce wait-time complaints.');
  }
  if (analyzed.some((a) => a.comment.toLowerCase().includes('cold'))) {
    recommendations.push('Review kitchen pass timing to ensure hot plates on delivery.');
  }
  recommendations.push('Share top positive comments with staff to reinforce good practices.');

  return {
    period,
    periodLabel,
    totalFeedback: analyzed.length,
    averageRating,
    automated: true,
    model: 'Savory AI Lexicon Sentiment Engine v1',
    sentimentBreakdown: {
      positive,
      neutral,
      negative,
      positivePercent: positivePercent(positive, total),
      neutralPercent: positivePercent(neutral, total),
      negativePercent: positivePercent(negative, total),
    },
    overallSentimentScore,
    ratingSentimentAlignment,
    byDay,
    bySource,
    topPositiveThemes: extractThemes(feedback, 'positive'),
    topNegativeThemes: extractThemes(feedback, 'negative'),
    recentAnalyzed: analyzed
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 8)
      .map((a) => ({
        id: a.id,
        customerName: a.customerName,
        rating: a.rating,
        comment: a.comment,
        sentiment: a.sentiment,
        score: a.score,
        confidence: a.confidence,
        createdAt: a.createdAt,
      })),
    insights,
    recommendations,
  };
}

function positivePercent(n: number, total: number): number {
  return Math.round((n / total) * 1000) / 10;
}
