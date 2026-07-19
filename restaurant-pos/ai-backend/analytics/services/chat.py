"""Savory AI chat — Google AI Studio (Gemini) + Pandas restaurant context."""
from __future__ import annotations

import json
import os
import urllib.error
import urllib.request
from typing import Any

import pandas as pd

from analytics.seed_data import get_store


def _gemini_key() -> str:
    return os.getenv('GEMINI_API_KEY', '').strip()


def _gemini_model() -> str:
    return os.getenv('GEMINI_MODEL', 'gemini-2.0-flash').strip() or 'gemini-2.0-flash'


def _build_snapshot() -> dict[str, Any]:
    store = get_store()
    sales_df = pd.DataFrame(store['sales'])
    inv_df = pd.DataFrame(store['inventory'])
    feedback_df = pd.DataFrame(store['feedback'])
    menu_df = pd.DataFrame(store.get('menuItems') or [])

    today = sales_df.iloc[-1] if len(sales_df) else None
    week_rev = float(sales_df.tail(7)['revenue'].sum()) if len(sales_df) else 0
    low_stock = inv_df[inv_df['quantity'] <= inv_df['minQuantity']]
    avg_rating = float(feedback_df['rating'].mean()) if len(feedback_df) else 0
    peak_hour = (
        pd.DataFrame(store['ordersByHour'])
        .sort_values('orders', ascending=False)
        .iloc[0]['hour']
        if store.get('ordersByHour')
        else '7PM'
    )

    price_by_name = {row['name']: float(row['price']) for _, row in menu_df.iterrows()} if len(menu_df) else {}
    cheapest = menu_df.nsmallest(1, 'price').iloc[0] if len(menu_df) else None
    priciest = menu_df.nlargest(1, 'price').iloc[0] if len(menu_df) else None

    price_ranges: dict[str, Any] | None = None
    mid_dish: dict[str, Any] | None = None
    if len(menu_df):
        sorted_menu = menu_df.sort_values('price').reset_index(drop=True)
        q_low = float(sorted_menu['price'].quantile(1 / 3))
        q_high = float(sorted_menu['price'].quantile(2 / 3))
        median_price = float(sorted_menu['price'].median())
        mid_idx = (sorted_menu['price'] - median_price).abs().idxmin()
        mid_row = sorted_menu.loc[mid_idx]
        mid_dish = {'name': str(mid_row['name']), 'price': float(mid_row['price'])}

        def _band(mask: pd.Series) -> dict[str, Any]:
            band = sorted_menu[mask]
            items = [
                {'name': str(r['name']), 'price': float(r['price'])}
                for _, r in band.iterrows()
            ]
            return {
                'items': items,
                'count': len(items),
                'total': round(float(band['price'].sum()), 2) if len(band) else 0.0,
                'min': float(band['price'].min()) if len(band) else 0.0,
                'max': float(band['price'].max()) if len(band) else 0.0,
            }

        price_ranges = {
            'low': _band(sorted_menu['price'] <= q_low),
            'mid': _band((sorted_menu['price'] > q_low) & (sorted_menu['price'] <= q_high)),
            'high': _band(sorted_menu['price'] > q_high),
            'menuTotal': round(float(sorted_menu['price'].sum()), 2),
            'menuCount': len(sorted_menu),
        }

    top_detailed = []
    for item in store.get('topSellingItems', [])[:5]:
        name = item['name']
        top_detailed.append({
            'name': name,
            'quantity': int(item.get('quantity', 0)),
            'revenue': float(item.get('revenue', 0)),
            'price': price_by_name.get(name),
        })

    return {
        'todayRevenue': float(today['revenue']) if today is not None else 0,
        'todayOrders': int(today['orders']) if today is not None else 0,
        'weekRevenue': week_rev,
        'lowStockItems': low_stock['name'].tolist(),
        'lowStockCount': len(low_stock),
        'topSelling': [x['name'] for x in top_detailed],
        'topSellingDetailed': top_detailed,
        'cheapestDish': (
            {'name': str(cheapest['name']), 'price': float(cheapest['price'])}
            if cheapest is not None else None
        ),
        'midDish': mid_dish,
        'priciestDish': (
            {'name': str(priciest['name']), 'price': float(priciest['price'])}
            if priciest is not None else None
        ),
        'priceRanges': price_ranges,
        'topCategory': store['revenueByCategory'][0]['name'] if store.get('revenueByCategory') else 'Main Course',
        'avgRating': round(avg_rating, 1),
        'reviewCount': len(feedback_df),
        'peakHour': peak_hour,
        'activeStaff': sum(1 for s in store.get('staff', []) if s.get('status') == 'active'),
        'occupiedTables': sum(1 for t in store.get('tables', []) if t.get('status') == 'occupied'),
        'totalTables': len(store.get('tables', [])),
    }


def _build_system_prompt(snapshot: dict[str, Any], role: str) -> str:
    low = ', '.join(snapshot['lowStockItems']) if snapshot['lowStockItems'] else 'none'
    top_parts = []
    for item in snapshot.get('topSellingDetailed') or []:
        price = f"${item['price']:.2f}" if item.get('price') is not None else 'n/a'
        top_parts.append(
            f"{item['name']} (menu {price}, sold {item['quantity']}, rev ${item['revenue']:,.2f})"
        )
    top = '; '.join(top_parts) if top_parts else 'n/a'
    cheapest = snapshot.get('cheapestDish')
    mid = snapshot.get('midDish')
    priciest = snapshot.get('priciestDish')
    cheapest_txt = (
        f"{cheapest['name']} ${cheapest['price']:.2f}" if cheapest else 'n/a'
    )
    mid_txt = f"{mid['name']} ${mid['price']:.2f}" if mid else 'n/a'
    priciest_txt = (
        f"{priciest['name']} ${priciest['price']:.2f}" if priciest else 'n/a'
    )
    ranges = snapshot.get('priceRanges') or {}
    low_r = ranges.get('low') or {}
    mid_r = ranges.get('mid') or {}
    high_r = ranges.get('high') or {}
    ranges_txt = (
        f"Low band total ${low_r.get('total', 0):.2f} ({low_r.get('count', 0)} dishes); "
        f"Mid band total ${mid_r.get('total', 0):.2f} ({mid_r.get('count', 0)} dishes); "
        f"High band total ${high_r.get('total', 0):.2f} ({high_r.get('count', 0)} dishes); "
        f"Full menu sum ${ranges.get('menuTotal', 0):.2f}"
    )

    role_guidance = {
        'admin': 'User is ADMIN — may ask about reports, staff, forecasts, sentiment, waste, and full business data.',
        'manager': 'User is MANAGER — focus on operations, menu, inventory, POS, and kitchen.',
        'server': 'User is SERVER — help with POS, taking orders, tables, and order status.',
        'chef': 'User is CHEF — help with kitchen display, prep workflow, and inventory.',
        'cashier': 'User is CASHIER — help with checkout, payments, and order history.',
    }.get(role, 'User is staff — help with restaurant POS tasks.')

    return f"""You are AI Chat Box, the intelligent assistant for Smart AI Integrated Cloud_Based Restaurant Management System.
You are powered by Google AI Studio (Gemini) with live Pandas analytics context.

{role_guidance}

LIVE RESTAURANT DATA (use these exact numbers when relevant):
- Today's revenue: ${snapshot['todayRevenue']:,.2f}
- Today's orders: {snapshot['todayOrders']}
- Last 7 days revenue: ${snapshot['weekRevenue']:,.2f}
- Active tables: {snapshot['occupiedTables']}/{snapshot['totalTables']}
- Low stock ({snapshot['lowStockCount']}): {low}
- Top sellers: {top}
- Lowest priced dish: {cheapest_txt}
- Mid-range dish: {mid_txt}
- Highest priced dish: {priciest_txt}
- Price range totals: {ranges_txt}
- Top category: {snapshot['topCategory']}
- Customer avg rating: {snapshot['avgRating']}/5 ({snapshot['reviewCount']} reviews)
- Peak order hour: {snapshot['peakHour']}
- Active staff: {snapshot['activeStaff']}

APP SECTIONS you can direct users to:
- POS System — take orders & checkout
- Kitchen Display — prep & mark orders ready
- Orders — order history & status
- Manage Menu — dishes & prices (admin/manager)
- Inventory — stock & restock
- Reports — sales summaries & revenue charts (admin)
- AI Features — forecast, recommendations, sentiment, waste optimizer (admin only)
- Staff Management — team roster (admin)

RULES:
- Be concise, friendly, and actionable (2–5 short paragraphs max).
- Use **bold** for key numbers and section names.
- Use bullet lists for steps.
- Answer in the same language the user writes in (English or Roman Urdu).
- If asked about forecasts/sentiment/waste/recommendations, mention **AI Features** in the admin sidebar (not Reports).
- Never invent numbers — only use the live data above."""


def _format_price_band(title: str, band: dict[str, Any] | None) -> list[str]:
    if not band or not band.get('items'):
        return []
    lines = [
        f"**{title}** (${band['min']:.2f}–${band['max']:.2f}) — "
        f"{band['count']} dishes, **total ${band['total']:.2f}**:"
    ]
    for item in band['items']:
        lines.append(f"• {item['name']} — **${item['price']:.2f}**")
    return lines


def _local_reply(message: str, snapshot: dict[str, Any], role: str) -> str:
    q = message.lower()
    wants_price = any(
        w in q
        for w in [
            'price', 'priced', 'pricing', 'cost', 'cheap', 'cheapest',
            'expensive', 'highest', 'lowest', 'most expensive', 'least expensive',
            'mid range', 'mid-range', 'midrange', 'middle', 'range',
        ]
    )
    wants_top = any(
        w in q
        for w in ['top sell', 'topsell', 'best sell', 'popular', 'best seller', 'bestseller']
    )
    wants_ranges = any(
        w in q
        for w in ['mid', 'middle', 'range', 'ranges', 'list', 'bands', 'tier']
    ) or ('highest' in q and 'lowest' in q)

    if wants_price:
        cheap = snapshot.get('cheapestDish')
        mid = snapshot.get('midDish')
        pricey = snapshot.get('priciestDish')
        ranges = snapshot.get('priceRanges')
        lines: list[str] = []

        if cheap:
            lines.append(f"**Lowest price:** {cheap['name']} — **${cheap['price']:.2f}**")
        if mid:
            lines.append(f"**Mid-range price:** {mid['name']} — **${mid['price']:.2f}**")
        if pricey:
            lines.append(f"**Highest price:** {pricey['name']} — **${pricey['price']:.2f}**")

        if wants_ranges and ranges:
            lines.append('')
            lines.extend(_format_price_band('Low range', ranges.get('low')))
            lines.append('')
            lines.extend(_format_price_band('Mid range', ranges.get('mid')))
            lines.append('')
            lines.extend(_format_price_band('High range', ranges.get('high')))
            lines.append('')
            lines.append(
                f"**Range totals:** Low **${ranges['low']['total']:.2f}** · "
                f"Mid **${ranges['mid']['total']:.2f}** · "
                f"High **${ranges['high']['total']:.2f}**"
            )
            lines.append(
                f"**Full menu:** {ranges['menuCount']} dishes — "
                f"**sum of all prices ${ranges['menuTotal']:.2f}**"
            )
        elif wants_top and snapshot.get('topSellingDetailed'):
            lines.append('\n**Top sellers:**')
            for item in snapshot['topSellingDetailed']:
                price = f"${item['price']:.2f}" if item.get('price') is not None else 'n/a'
                lines.append(
                    f"• {item['name']} — menu **{price}** "
                    f"({item['quantity']} sold, ${item['revenue']:,.2f} revenue)"
                )

        if lines:
            lines.append('\nSee full list in **Manage Menu** or the public **Menu**.')
            return '\n'.join(lines)

    if wants_top or any(w in q for w in ['top selling', 'top dish', 'best dish']):
        lines = ['**Top sellers:**']
        for item in snapshot.get('topSellingDetailed') or []:
            price = f"${item['price']:.2f}" if item.get('price') is not None else 'n/a'
            lines.append(
                f"• {item['name']} — menu **{price}** "
                f"({item['quantity']} sold, ${item['revenue']:,.2f} revenue)"
            )
        if len(lines) == 1:
            lines.append('• No sales data yet.')
        lines.append('\nUse **POS** to order or **Manage Menu** to edit items.')
        return '\n'.join(lines)

    if any(w in q for w in ['revenue', 'sales', 'money', 'earning']):
        return (
            f"Today's revenue is **${snapshot['todayRevenue']:,.2f}** from **{snapshot['todayOrders']}** orders.\n"
            f"Last 7 days: **${snapshot['weekRevenue']:,.2f}**.\n"
            "Open **Dashboard** (admin) or **Reports** for charts."
        )

    if any(w in q for w in ['forecast', 'predict', 'prediction']):
        return (
            "Open **AI Features → Sales Forecast** (admin sidebar) for the next 7–14 days.\n"
            "Predictions use ensemble / Pandas-style time-series analysis."
        )

    if any(w in q for w in ['sentiment', 'review', 'feedback', 'rating']):
        return (
            f"Average customer rating: **{snapshot['avgRating']}/5** ({snapshot['reviewCount']} reviews).\n"
            "See **AI Features → Sentiment** for themes, scores, and classified reviews."
        )

    if any(w in q for w in ['waste', 'optimizer', 'margin']):
        return "Open **AI Features → Waste & Revenue** for waste reduction and profit optimization insights."

    if any(w in q for w in ['recommend', 'upsell', 'apriori', 'association']):
        return "Open **AI Features → Recommendations** for Apriori-style bought-together pairs and POS upsells."

    # Match inventory carefully — avoid treating "lowest" as low stock
    if (
        'inventory' in q
        or 'low stock' in q
        or 'low-stock' in q
        or 'out of stock' in q
        or (q.strip() in {'stock', 'stocks'} or ' restock' in f' {q}')
        or ('stock' in q and 'price' not in q and 'dish' not in q and 'lowest' not in q)
    ):
        if snapshot['lowStockItems']:
            items = '\n'.join(f"• {n}" for n in snapshot['lowStockItems'])
            return f"**{snapshot['lowStockCount']}** low-stock item(s):\n{items}\n\nGo to **Inventory** to restock."
        return "All stock levels are OK. Check **Inventory** for details."

    if any(w in q for w in ['menu', 'dish', 'dishes']):
        cheap = snapshot.get('cheapestDish')
        mid = snapshot.get('midDish')
        pricey = snapshot.get('priciestDish')
        top = '\n'.join(f"• {n}" for n in snapshot['topSelling'])
        bits = [f"Top sellers:\n{top}"]
        if cheap and mid and pricey:
            bits.append(
                f"\nPrices: lowest **{cheap['name']}** ${cheap['price']:.2f} · "
                f"mid **{mid['name']}** ${mid['price']:.2f} · "
                f"highest **{pricey['name']}** ${pricey['price']:.2f}"
            )
        bits.append('\nUse **POS** to order or **Manage Menu** to edit items.')
        return '\n'.join(bits)

    if any(w in q for w in ['order', 'pos', 'checkout', 'cart', 'place']):
        return (
            "**How to place an order:**\n"
            "1. Open **POS System**\n"
            "2. Tap menu items to add to cart\n"
            "3. Set table & order type\n"
            "4. **Checkout** and complete payment"
        )

    if any(w in q for w in ['kitchen', 'prep', 'cook']):
        return "Open **Kitchen Display** — auto-refreshes every 10s. Mark items preparing → ready."

    if any(w in q for w in ['table']):
        return f"**{snapshot['occupiedTables']}/{snapshot['totalTables']}** tables occupied. Set table in POS for dine-in."

    if any(w in q for w in ['staff', 'team', 'employee']):
        if role == 'admin':
            return f"**{snapshot['activeStaff']}** active staff. Manage team in **Staff Management**."
        return "Contact your manager or admin for staff-related questions."

    if any(w in q for w in ['hello', 'hi', 'hey', 'help', 'salam', 'aoa']):
        return (
            "Hi! I'm **AI Chat Box** (Django + Pandas + Google AI Studio).\n\n"
            "Ask me about:\n"
            "• Lowest / mid / highest menu prices\n"
            "• Price range lists & totals\n"
            "• Top sellers\n"
            "• Revenue & inventory\n"
            "• How to use POS & Kitchen"
        )

    return (
        f"**AI Chat Box** — Revenue today: **${snapshot['todayRevenue']:,.2f}**, "
        f"{snapshot['lowStockCount']} low-stock item(s).\n\n"
        "Try: *lowest mid and highest price*, *top selling*, *inventory*, or *how to place an order*.\n"
        "Add **GEMINI_API_KEY** in `ai-backend/.env` for Google AI Studio answers."
    )


def _call_gemini(
    system_prompt: str,
    history: list[dict[str, str]],
    message: str,
) -> str | None:
    api_key = _gemini_key()
    if not api_key:
        return None

    contents: list[dict[str, Any]] = []
    for turn in history[-10:]:
        role = turn.get('role', 'user')
        text = (turn.get('content') or '').strip()
        if not text:
            continue
        gemini_role = 'model' if role == 'assistant' else 'user'
        contents.append({'role': gemini_role, 'parts': [{'text': text}]})

    contents.append({'role': 'user', 'parts': [{'text': message}]})

    payload = {
        'systemInstruction': {'parts': [{'text': system_prompt}]},
        'contents': contents,
        'generationConfig': {
            'temperature': 0.65,
            'maxOutputTokens': 700,
            'topP': 0.9,
        },
    }

    url = (
        f'https://generativelanguage.googleapis.com/v1beta/models/'
        f'{_gemini_model()}:generateContent?key={api_key}'
    )

    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode('utf-8'),
        headers={'Content-Type': 'application/json'},
        method='POST',
    )

    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode('utf-8'))
        candidates = data.get('candidates') or []
        if not candidates:
            return None
        parts = candidates[0].get('content', {}).get('parts') or []
        text = ''.join(p.get('text', '') for p in parts).strip()
        return text or None
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode('utf-8', errors='replace')
        print(f'Gemini API error ({exc.code}): {err_body}')
        return None
    except Exception as exc:
        print(f'Gemini request failed: {exc}')
        return None


def process_chat(
    message: str,
    role: str = 'staff',
    history: list[dict[str, str]] | None = None,
) -> dict[str, str]:
    snapshot = _build_snapshot()
    system_prompt = _build_system_prompt(snapshot, role)
    history = history or []

    gemini_reply = _call_gemini(system_prompt, history, message)
    if gemini_reply:
        return {'reply': gemini_reply, 'source': 'gemini'}

    return {
        'reply': _local_reply(message, snapshot, role),
        'source': 'assistant',
    }
