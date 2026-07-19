import { buildSystemContext, getRestaurantSnapshot } from './restaurantContext.js';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatResponse {
  reply: string;
  source: 'openai' | 'assistant';
}

function formatCurrency(n: number): string {
  return `$${n.toFixed(2)}`;
}

function localAssistantReply(message: string, snapshot: Awaited<ReturnType<typeof getRestaurantSnapshot>>): string {
  const q = message.toLowerCase();

  if (/revenue|sales|earning|income|money/.test(q)) {
    return `Today's revenue is **${formatCurrency(snapshot.todayRevenue)}** from **${snapshot.paidOrdersToday}** paid order(s). You have **${snapshot.todayOrders}** total orders today. Check the Dashboard for charts and trends.`;
  }

  if (/order|ticket/.test(q) && !/how|place|create/.test(q)) {
    return `Today there are **${snapshot.todayOrders}** orders (**${snapshot.paidOrdersToday}** paid). The kitchen has **${snapshot.pendingKitchenOrders}** order(s) pending or preparing. Open **Orders** or **Kitchen Display** for details.`;
  }

  if (/low stock|inventory|stock|restock/.test(q)) {
    if (snapshot.lowStockItems.length === 0) {
      return 'All inventory items are above minimum stock levels. Open **Inventory** to view or restock items.';
    }
    return `**${snapshot.lowStockItems.length}** item(s) are low on stock:\n${snapshot.lowStockItems.map((i) => `• ${i}`).join('\n')}\n\nGo to **Inventory** and click **Restock** on any item.`;
  }

  if (/popular|menu|dish|food|bruschetta|item/.test(q)) {
  const popular = snapshot.popularItems.length
      ? snapshot.popularItems.map((n) => `• ${n}`).join('\n')
      : 'No popular items flagged.';
    return `Popular menu items:\n${popular}\n\nOpen **POS System** to add items to the cart, or **Menu** to manage the menu.`;
  }

  if (/top sell|best sell|selling/.test(q)) {
    const list = snapshot.topSelling.length
      ? snapshot.topSelling.map((n) => `• ${n}`).join('\n')
      : 'No sales data yet.';
    return `Top selling items:\n${list}\n\nSee **Reports** for sales charts, or **AI Features** for recommendation pairs.`;
  }

  if (/table/.test(q)) {
    return `**${snapshot.activeTables}** of **${snapshot.totalTables}** tables are currently occupied. Assign a table in the POS cart panel when taking dine-in orders.`;
  }

  if (/how.*(pos|order|pay|checkout|cart)|place.*order|add.*cart|checkout/.test(q)) {
    return `To place an order:\n1. Open **POS System**\n2. Click menu items to add them to the cart\n3. Set table number and order type\n4. Click **Checkout** and complete payment\n\nPaid orders count toward today's revenue on the Dashboard.`;
  }

  if (/kitchen/.test(q)) {
    return `Open **Kitchen Display** to see active orders. It auto-refreshes every 10 seconds. Update item status as dishes are prepared and served.`;
  }

  if (/forecast|predict|demand/.test(q)) {
    return 'Open **AI Features → Sales Forecast** (admin sidebar) for 7–14 day revenue/order predictions, accuracy %, and AI insights.';
  }

  if (/recommend|upsell|apriori|bought together|association/.test(q)) {
    return 'Open **AI Features → Recommendations** to see Apriori-style item pairs and POS upsell suggestions mined from order baskets.';
  }

  if (/waste|optimizer|efficiency/.test(q)) {
    return 'Open **AI Features → Waste & Revenue** for waste risk estimates, savings potential, efficiency score, and AI action recommendations.';
  }

  if (/report|analytics|chart/.test(q) && !/forecast|sentiment|waste|recommend/.test(q)) {
    return 'Open **Reports** for sales summaries and revenue charts. For AI modules (forecast, recommendations, sentiment, waste), open **AI Features** in the admin sidebar.';
  }

  if (/sentiment|review|feedback|customer.*(happy|sad|angry)|rating/.test(q)) {
    return `Customer sentiment is analyzed in **AI Features → Sentiment** (admin only).\n\nOpen that page for ${q.includes('month') ? 'monthly' : 'weekly'} scores, themes, classified reviews, and recommendations.`;
  }

  if (/staff|employee|team/.test(q)) {
    return 'Manage staff in the **Staff** section — add members, edit roles, and view shifts. Admins and managers have access to staff management.';
  }

  if (/ai feature|ai module|artificial intelligence/.test(q)) {
    return 'Admin sidebar → **AI Features** has four modules:\n1. Sales Forecast\n2. Recommendations\n3. Sentiment\n4. Waste & Revenue\n\nPlus this **AI Chat Box** for quick questions.';
  }

  if (/hello|hi|hey|help/.test(q)) {
    return `Hello! I'm **AI Chat Box**, your restaurant assistant. I can help with:\n• Today's revenue and orders\n• Low stock alerts\n• Menu and top sellers\n• How to use POS, Kitchen, Reports, and **AI Features**\n\nTry asking: "What's today's revenue?" or "Show sales forecast"`;
  }

  return `I'm the AI assistant for Smart AI Integrated Cloud_Based Restaurant Management System. I can help with revenue, orders, inventory, menu, POS workflow, reports, and **AI Features**.\n\n**Quick stats:** ${formatCurrency(snapshot.todayRevenue)} revenue today, ${snapshot.todayOrders} orders, ${snapshot.lowStockItems.length} low-stock item(s).\n\nAsk me something specific, or add an OpenAI API key in \`backend/.env\` for smarter answers.`;
}

async function callOpenAI(
  systemPrompt: string,
  history: ChatMessage[],
  message: string
): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.OPENAI_MODEL ?? 'gpt-4o-mini';
  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-8).map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: message },
  ];

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: 500,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    console.error('OpenAI error:', err);
    return null;
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  return data.choices?.[0]?.message?.content?.trim() ?? null;
}

export async function processChatMessage(
  message: string,
  history: ChatMessage[],
  userRole?: string
): Promise<ChatResponse> {
  const snapshot = await getRestaurantSnapshot();
  const systemPrompt = buildSystemContext(snapshot, userRole);

  const aiReply = await callOpenAI(systemPrompt, history, message);
  if (aiReply) {
    return { reply: aiReply, source: 'openai' };
  }

  return {
    reply: localAssistantReply(message, snapshot),
    source: 'assistant',
  };
}
