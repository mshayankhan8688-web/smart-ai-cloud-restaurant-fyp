import { useMemo } from 'react';
import { Sparkles, Link2, ShoppingBag } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useOrderStore } from '@/store/orderStore';
import { formatCurrency } from '@/utils/formatters';

interface PairRule {
  left: string;
  right: string;
  support: number;
  confidence: number;
  liftHint: string;
}

/** Simple Apriori-style pair mining from order baskets. */
function minePairs(
  baskets: string[][],
  minSupport = 2
): PairRule[] {
  const pairCounts = new Map<string, { left: string; right: string; count: number }>();
  const itemCounts = new Map<string, number>();

  baskets.forEach((basket) => {
    const unique = [...new Set(basket)].sort();
    unique.forEach((item) => {
      itemCounts.set(item, (itemCounts.get(item) ?? 0) + 1);
    });
    for (let i = 0; i < unique.length; i++) {
      for (let j = i + 1; j < unique.length; j++) {
        const left = unique[i];
        const right = unique[j];
        const key = `${left}|||${right}`;
        const prev = pairCounts.get(key);
        if (prev) prev.count += 1;
        else pairCounts.set(key, { left, right, count: 1 });
      }
    }
  });

  const total = Math.max(baskets.length, 1);
  const rules: PairRule[] = [];

  pairCounts.forEach(({ left, right, count }) => {
    if (count < minSupport) return;
    const leftCount = itemCounts.get(left) ?? 1;
    const confidence = Math.round((count / leftCount) * 100);
    const support = Math.round((count / total) * 100);
    rules.push({
      left,
      right,
      support,
      confidence,
      liftHint:
        confidence >= 60
          ? 'Strong upsell pair — suggest at POS'
          : confidence >= 40
            ? 'Useful bundle for combos'
            : 'Occasional pairing',
    });
  });

  return rules.sort((a, b) => b.confidence - a.confidence || b.support - a.support).slice(0, 12);
}

export function RecommendationsPanel() {
  const orders = useOrderStore((s) => s.orders);

  const { rules, baskets, topAddOns } = useMemo(() => {
    const baskets = orders
      .filter((o) => o.status !== 'cancelled')
      .map((o) =>
        o.items
          .filter((i) => i.status !== 'cancelled')
          .map((i) => i.name)
      )
      .filter((b) => b.length >= 2);

    const rules = minePairs(baskets, baskets.length >= 8 ? 2 : 1);

    const addOnCounts = new Map<string, number>();
    rules.forEach((r) => {
      addOnCounts.set(r.right, (addOnCounts.get(r.right) ?? 0) + r.confidence);
    });
    const topAddOns = [...addOnCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, score]) => ({ name, score }));

    return { rules, baskets, topAddOns };
  }, [orders]);

  const paidRevenue = orders
    .filter((o) => o.paymentStatus === 'paid')
    .reduce((s, o) => s + o.total, 0);

  return (
    <div className="space-y-4">
      <Card padding="md">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            <h3 className="font-semibold text-secondary-900 dark:text-secondary-100 flex items-center gap-2">
              <Sparkles size={18} className="text-primary-600" />
              Product Recommendations
            </h3>
            <p className="text-sm text-secondary-500 mt-1">
              Association-rule mining (Apriori-style) from order baskets — items frequently bought together.
            </p>
          </div>
          <Badge variant="info">{baskets.length} baskets analyzed</Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          <div className="rounded-xl bg-secondary-50 dark:bg-secondary-900/40 p-3">
            <p className="text-xs text-secondary-500">Rules found</p>
            <p className="text-xl font-bold text-secondary-900 dark:text-secondary-100">{rules.length}</p>
          </div>
          <div className="rounded-xl bg-secondary-50 dark:bg-secondary-900/40 p-3">
            <p className="text-xs text-secondary-500">Paid order revenue</p>
            <p className="text-xl font-bold text-secondary-900 dark:text-secondary-100">
              {formatCurrency(paidRevenue)}
            </p>
          </div>
          <div className="rounded-xl bg-secondary-50 dark:bg-secondary-900/40 p-3">
            <p className="text-xs text-secondary-500">Best add-on target</p>
            <p className="text-sm font-semibold text-primary-600 mt-1">
              {topAddOns[0]?.name ?? 'Need more orders'}
            </p>
          </div>
        </div>

        {rules.length === 0 ? (
          <p className="text-sm text-secondary-500 py-6 text-center">
            Not enough multi-item orders yet. Place a few combo orders in POS to generate recommendations.
          </p>
        ) : (
          <div className="space-y-3">
            {rules.map((rule) => (
              <div
                key={`${rule.left}-${rule.right}`}
                className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-3 rounded-xl border border-secondary-200 dark:border-secondary-700"
              >
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <Link2 size={16} className="text-primary-600 shrink-0" />
                  <p className="text-sm text-secondary-900 dark:text-secondary-100">
                    <span className="font-medium">{rule.left}</span>
                    <span className="text-secondary-400 mx-2">→</span>
                    <span className="font-medium">{rule.right}</span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <Badge variant="default">Support {rule.support}%</Badge>
                  <Badge variant="success">Confidence {rule.confidence}%</Badge>
                </div>
                <p className="text-xs text-secondary-500 sm:w-48">{rule.liftHint}</p>
              </div>
            ))}
          </div>
        )}
      </Card>

      {topAddOns.length > 0 && (
        <Card padding="md">
          <h4 className="font-semibold text-secondary-900 dark:text-secondary-100 mb-3 flex items-center gap-2">
            <ShoppingBag size={16} />
            Suggested POS upsells
          </h4>
          <ul className="space-y-2">
            {topAddOns.map((item, i) => (
              <li
                key={item.name}
                className="flex items-center justify-between text-sm text-secondary-600 dark:text-secondary-400"
              >
                <span>
                  {i + 1}. {item.name}
                </span>
                <span className="text-xs text-secondary-400">score {item.score}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
