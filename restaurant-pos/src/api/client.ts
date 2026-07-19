const RAILWAY_API =
  'https://smart-ai-cloud-restaurant-fyp-production.up.railway.app/api';

const envApiUrl = import.meta.env.VITE_API_URL as string | undefined;

// In production the frontend (Vercel) and backend (Railway) live on different
// origins, so VITE_API_URL must be an absolute URL. If it is missing or set to a
// relative path (e.g. "/api", which Vercel would resolve to its own SPA and 405
// the login POST), fall back to the known Railway API to avoid a broken login.
export const API_BASE = import.meta.env.PROD
  ? envApiUrl && /^https?:\/\//i.test(envApiUrl)
    ? envApiUrl
    : RAILWAY_API
  : envApiUrl ?? '/api';

function getToken(): string | null {
  try {
    const raw = localStorage.getItem('savory-auth');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { state?: { token?: string } };
    return parsed.state?.token ?? null;
  } catch {
    return null;
  }
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    const isProd = typeof window !== 'undefined' && !window.location.hostname.includes('localhost');
    throw new ApiError(
      isProd
        ? 'Cannot reach the API server. Check that the Railway backend is online and VITE_API_URL is set.'
        : 'Cannot reach the API server. Run "npm run dev:full" in a second terminal and ensure MongoDB is running.',
      0
    );
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: response.statusText }));
    const message =
      response.status === 502 || response.statusText === 'Bad Gateway'
        ? 'API server is not running. Open a new terminal and run: npm run api (or npm run dev:full). Also ensure MongoDB is started.'
        : body.error ?? 'Request failed';
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
