import { useEffect, useState } from 'react';

type ApiStatus = 'checking' | 'ready' | 'starting' | 'offline';

export function useApiHealth(pollMs = 3000): ApiStatus {
  const [status, setStatus] = useState<ApiStatus>('checking');

  useEffect(() => {
    let cancelled = false;

    async function check() {
      try {
        const res = await fetch('/api/health');
        if (!cancelled) {
          setStatus(res.ok ? 'ready' : 'starting');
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
