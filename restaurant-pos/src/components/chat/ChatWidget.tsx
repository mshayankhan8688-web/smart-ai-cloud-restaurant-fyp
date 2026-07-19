import { useEffect, useRef, useState } from 'react';
import { Bot, X, Send, Sparkles, Loader2, Trash2, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import { chatApi } from '@/api';
import { useAuthStore } from '@/store/authStore';
import { isAdminPanel } from '@/utils/roles';
import type { AuthUser } from '@/types';

type ChatSource = 'gemini' | 'openai' | 'assistant';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  source?: ChatSource;
}

const WELCOME: Message = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hi! I'm **AI Chat Box** — admin assistant for Smart AI Integrated Cloud_Based Restaurant Management System.\n\nAsk about revenue, **AI Features** (forecast, recommendations, sentiment, waste), inventory, or POS help.",
  source: 'assistant',
};

function getQuickPrompts(role: AuthUser['role']): string[] {
  if (isAdminPanel(role)) {
    return [
      "What's today's revenue?",
      'Open AI Features forecast',
      'Customer sentiment summary',
      'Any low stock items?',
    ];
  }
  if (role === 'chef') {
    return ['Kitchen workflow help', 'Any low stock items?', 'Peak order hours?'];
  }
  if (role === 'cashier') {
    return ['How to checkout?', "Today's revenue?", 'View order history'];
  }
  return [
    'How do I place an order?',
    'Any low stock items?',
    'Top selling items?',
  ];
}

function renderMarkdownLite(text: string) {
  return text.split('\n').map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g).map((part, j) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={j}>{part.slice(2, -2)}</strong>;
      }
      return part;
    });
    return (
      <span key={i}>
        {parts}
        {i < text.split('\n').length - 1 && <br />}
      </span>
    );
  });
}

function SourceBadge({ source }: { source?: ChatSource }) {
  if (source === 'gemini') {
    return (
      <span className="flex items-center gap-1 mt-1.5 text-[10px] text-primary-600 dark:text-primary-400">
        <Sparkles size={10} /> Google AI Studio
      </span>
    );
  }
  if (source === 'openai') {
    return (
      <span className="flex items-center gap-1 mt-1.5 text-[10px] opacity-60">
        <Sparkles size={10} /> OpenAI
      </span>
    );
  }
  if (source === 'assistant') {
    return (
      <span className="flex items-center gap-1 mt-1.5 text-[10px] text-secondary-400">
        <Zap size={10} /> Pandas assistant
      </span>
    );
  }
  return null;
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const user = useAuthStore((s) => s.user);
  const role = user?.role ?? 'server';
  const isAdmin = Boolean(user && isAdminPanel(role));
  const quickPrompts = getQuickPrompts(role);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open, loading]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  if (!isAdmin) {
    return null;
  }

  const clearChat = () => {
    setMessages([WELCOME]);
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const history = [...messages, userMsg]
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({ role: m.role, content: m.content }));

      const { reply, source } = await chatApi.send(trimmed, history);

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: reply,
          source: source as ChatSource,
        },
      ]);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to get reply');
    } finally {
      setLoading(false);
    }
  };

  const showQuickPrompts = messages.length <= 1 && !loading;

  return (
    <>
      {open && (
        <div className="fixed bottom-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[26rem] max-h-[min(36rem,calc(100vh-6rem))] flex flex-col bg-white dark:bg-secondary-800 rounded-2xl shadow-2xl border border-secondary-200 dark:border-secondary-700 overflow-hidden animate-scale-in origin-bottom-right">
          <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-primary-600 via-primary-700 to-accent-700 text-white shrink-0">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center ring-2 ring-white/30">
              <Bot size={22} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm flex items-center gap-1.5">
                AI Chat Box
                <Sparkles size={12} className="text-primary-200" />
              </p>
              <p className="text-xs text-white/75 truncate">
                Google AI Studio · {user?.name ?? 'Staff'}
              </p>
            </div>
            <button
              onClick={clearChat}
              className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
              aria-label="Clear chat"
              title="Clear chat"
            >
              <Trash2 size={16} />
            </button>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
              aria-label="Close chat"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[18rem] bg-secondary-50/50 dark:bg-secondary-900/30">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-full bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center mr-2 mt-1 shrink-0">
                    <Bot size={14} className="text-primary-600" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-primary-600 text-white rounded-br-md shadow-sm'
                      : 'bg-white dark:bg-secondary-800 text-secondary-800 dark:text-secondary-200 rounded-bl-md border border-secondary-200/80 dark:border-secondary-700 shadow-sm'
                  }`}
                >
                  {msg.role === 'assistant' ? renderMarkdownLite(msg.content) : msg.content}
                  {msg.role === 'assistant' && <SourceBadge source={msg.source} />}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center shrink-0">
                  <Bot size={14} className="text-primary-600" />
                </div>
                <div className="bg-white dark:bg-secondary-800 rounded-2xl rounded-bl-md px-4 py-3 border border-secondary-200 dark:border-secondary-700 shadow-sm flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin text-primary-600" />
                  <span className="text-xs text-secondary-500">Thinking with AI Studio…</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {showQuickPrompts && (
            <div className="px-4 pb-2 flex flex-wrap gap-2 shrink-0 bg-secondary-50/50 dark:bg-secondary-900/20">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="text-xs px-3 py-1.5 rounded-full border border-primary-200 dark:border-primary-800 text-primary-700 dark:text-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 border-t border-secondary-200 dark:border-secondary-700 flex gap-2 shrink-0 bg-white dark:bg-secondary-800"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about sales, menu, POS…"
              disabled={loading}
              className="flex-1 px-3 py-2.5 rounded-xl border border-secondary-200 dark:border-secondary-600 bg-secondary-50 dark:bg-secondary-900 text-sm text-secondary-900 dark:text-secondary-100 placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 rounded-xl bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
              aria-label="Send message"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        className={`fixed bottom-6 right-4 sm:right-6 z-50 w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all duration-200 ${
          open
            ? 'bg-secondary-700 dark:bg-secondary-600 text-white scale-95'
            : 'bg-gradient-to-br from-primary-500 to-accent-600 text-white hover:scale-105 hover:shadow-xl'
        }`}
        aria-label={open ? 'Close AI Chat Box' : 'Open AI Chat Box'}
      >
        {open ? <X size={24} /> : <Bot size={26} />}
        {!open && (
          <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
        )}
      </button>
    </>
  );
}
