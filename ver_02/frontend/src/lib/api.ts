const BASE = import.meta.env.VITE_API_URL || '';

async function get<T>(path: string, params: Record<string,string|number> = {}): Promise<T> {
  const qs = new URLSearchParams(Object.entries(params).map(([k,v]) => [k, String(v)])).toString();
  const res = await fetch(`${BASE}${path}${qs ? '?'+qs : ''}`);
  if (!res.ok) throw new Error(`API ${path} → ${res.status}`);
  return res.json();
}

export const api = {
  search:       (q: string, category?: string) => get<any>('/api/search',       { q, ...(category ? {category} : {}), limit: 20 }),
  autocomplete: (q: string) => get<any>('/api/autocomplete', { q }),
  rhythms:      (p: any)    => get<any>('/api/rhythms', p),
  chaos:        (p: any)    => get<any>('/api/chaos',   p),
  trends:       (p: any)    => get<any>('/api/trends',  p),
  correlations: (p: any)    => get<any>('/api/correlations', p),
  triggers:     (p: any)    => get<any>('/api/triggers',p),
  genres:       (p: any)    => get<any>('/api/genres',  p),
  recent:       (limit=10)  => get<any>('/api/events/recent', { limit }),
};
