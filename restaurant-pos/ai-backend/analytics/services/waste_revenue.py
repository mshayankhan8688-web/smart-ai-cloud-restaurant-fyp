"""Waste & revenue optimization with Pandas."""
from __future__ import annotations

from datetime import datetime, timedelta

import pandas as pd
import numpy as np


def _days_until(expiry: str | None) -> int | None:
    if not expiry:
        return None
    try:
        exp = datetime.strptime(expiry[:10], '%Y-%m-%d')
    except ValueError:
        return None
    return (exp.date() - datetime.utcnow().date()).days


def generate_waste_revenue_analysis(store: dict, period: str = 'week') -> dict:
    period_days = 30 if period == 'month' else 7
    period_label = 'Last 30 Days' if period == 'month' else 'Last 7 Days'

    sales_df = pd.DataFrame(store['sales']).tail(period_days * 2)
    sales_df['revenue'] = pd.to_numeric(sales_df['revenue'])
    sales_df['profit'] = pd.to_numeric(sales_df['profit'])
    sales_df['orders'] = pd.to_numeric(sales_df['orders'])

    current = sales_df.tail(period_days)
    previous = sales_df.head(period_days)

    total = float(current['revenue'].sum())
    prev_total = float(previous['revenue'].sum()) if len(previous) else 0
    profit = float(current['profit'].sum())
    change_pct = round(((total - prev_total) / prev_total * 100), 1) if prev_total else 0

    inv_df = pd.DataFrame(store['inventory'])
    at_risk = []
    overstock_val = 0.0
    expiry_val = 0.0

    for row in inv_df.itertuples():
        optimal = (row.minQuantity + row.maxQuantity) / 2
        excess = max(0, row.quantity - optimal * 1.1)
        if excess > 0:
            loss = excess * row.costPerUnit * 0.35
            overstock_val += loss
            if loss > 15:
                at_risk.append({
                    'id': row.id, 'name': row.name, 'risk': 'high' if excess > optimal * 0.5 else 'medium',
                    'reason': f'Overstocked ({row.quantity} {row.unit})',
                    'estimatedLoss': round(loss, 2), 'quantityAtRisk': round(excess, 1),
                    'unit': row.unit, 'action': f'Reduce order by {int(excess)} {row.unit}; use in specials',
                })
        days_left = _days_until(getattr(row, 'expiryDate', None))
        if days_left is not None and days_left <= 5:
            ratio = 0.55 if days_left <= 2 else 0.35 if days_left <= 4 else 0.2
            if days_left < 0:
                ratio = 0.9
            loss = row.quantity * row.costPerUnit * ratio
            expiry_val += loss
            risk = 'critical' if days_left <= 2 or days_left < 0 else 'high'
            at_risk.append({
                'id': row.id, 'name': row.name, 'risk': risk,
                'reason': f'Expires in {days_left} day(s)' if days_left >= 0 else 'Past expiry',
                'estimatedLoss': round(loss, 2), 'quantityAtRisk': row.quantity,
                'unit': row.unit, 'action': 'Chef special today' if days_left <= 2 else 'Prioritize in prep',
            })

    at_risk.sort(key=lambda x: x['estimatedLoss'], reverse=True)
    waste_est = round(overstock_val + expiry_val, 2)
    savings = round(waste_est * 0.72, 2)

    hourly_df = pd.DataFrame(store['ordersByHour'])
    avg_orders = float(hourly_df['orders'].mean())
    peak = hourly_df[hourly_df['orders'] >= avg_orders * 1.15].to_dict('records')
    slow = hourly_df[hourly_df['orders'] < avg_orders * 0.6].sort_values('orders').head(4).to_dict('records')

    total_hourly = float(hourly_df['orders'].sum())
    hourly_rev = hourly_df.assign(
        estimatedRevenue=(hourly_df['orders'] / total_hourly * total).round(2),
        orders_scaled=(hourly_df['orders'] * (period_days / 7)).round(0).astype(int),
    ).rename(columns={'orders_scaled': 'orders'}).to_dict('records')

    by_day = current.assign(
        date=current['date'],
        revenue=current['revenue'].round(2),
        profit=current['profit'].round(2),
        orders=current['orders'].astype(int),
    ).to_dict('records')

    sorted_days = current.sort_values('revenue', ascending=False)
    recommendations = []
    if slow:
        uplift = total * 0.08
        recommendations.append({
            'type': 'revenue', 'priority': 'high',
            'title': f"Boost slow period: {slow[0]['hour']}",
            'description': 'Run happy-hour combo during low-traffic hours.',
            'estimatedImpact': round(uplift), 'impactLabel': f'+~${round(uplift)} / period',
        })
    if at_risk:
        recommendations.append({
            'type': 'waste', 'priority': 'high',
            'title': f"Reduce waste: {at_risk[0]['name']}",
            'description': at_risk[0]['action'],
            'estimatedImpact': round(at_risk[0]['estimatedLoss'] * 0.7),
            'impactLabel': f"Save ~${round(at_risk[0]['estimatedLoss'] * 0.7)}",
        })

    rev_gain = sum(r['estimatedImpact'] for r in recommendations if r['type'] == 'revenue')
    waste_red = sum(r['estimatedImpact'] for r in recommendations if r['type'] == 'waste')

    return {
        'period': period,
        'periodLabel': period_label,
        'daysAnalyzed': period_days,
        'generatedAt': datetime.utcnow().isoformat() + 'Z',
        'revenue': {
            'total': round(total, 2),
            'previousTotal': round(prev_total, 2),
            'changePercent': change_pct,
            'profit': round(profit, 2),
            'profitMargin': round(profit / total * 100, 1) if total else 0,
            'avgDailyRevenue': round(total / period_days, 2),
            'byDay': by_day,
        },
        'waste': {
            'currentWasteEstimate': waste_est,
            'potentialSavings': savings,
            'savingsPercent': round(savings / waste_est * 100) if waste_est else 0,
            'overstockValue': round(overstock_val, 2),
            'expiryRiskValue': round(expiry_val, 2),
            'atRiskItems': at_risk[:8],
        },
        'timeAnalysis': {
            'peakHours': peak,
            'slowHours': slow,
            'bestPerformingDays': sorted_days.head(3)[['date', 'revenue']].to_dict('records'),
            'slowestDays': current.nsmallest(3, 'revenue')[['date', 'revenue']].to_dict('records'),
            'hourlyRevenueEstimate': sorted(hourly_rev, key=lambda x: x['estimatedRevenue'], reverse=True),
        },
        'categoryInsights': {
            'topCategory': store['revenueByCategory'][0]['name'],
            'underperformingCategory': store['revenueByCategory'][-1]['name'],
            'categories': store['revenueByCategory'],
        },
        'recommendations': recommendations,
        'summary': {
            'projectedRevenueGain': round(rev_gain),
            'projectedWasteReduction': round(waste_red),
            'netBenefit': round(rev_gain + waste_red),
            'efficiencyScore': min(98, int(62 + min(profit / total * 100 if total else 0, 35) * 0.5)),
        },
    }
