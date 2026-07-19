import { useEffect, useState } from 'react';
import { API_BASE } from '@/api/client';

type ApiStatus = 'checking' | 'ready' | 'starting' | 'offline';

export function useApiHealth(pollMs = 3000): ApiStatus {
  const [status, setStatus] = useState<ApiStatus>('checking');

  useEffect(() => {
    let cancelled = false;

    async function check() {
      try {
        const res = await fetch(`${API_BASE}/health`);
        const contentType = res.headers.get('content-type') ?? '';
        // Vercel SPA rewrites can return 200 HTML for /api/* — that is not a real API.
        const isJson = contentType.includes('application/json');
        if (!cancelled) {
          setStatus(res.ok && isJson ? 'ready' : 'starting');
        }
      } catch {
        if (!cancelled) {
          setStatus('offline');
        }
      }
    }

    check();
    const id = setInterval(check, pollMs);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [pollMs]);

  return status;
}
