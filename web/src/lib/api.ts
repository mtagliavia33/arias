async function j<T>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, {
    ...init,
    headers: { 'content-type': 'application/json', ...(init?.headers || {}) },
  });
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
  return r.json();
}

export const api = {
  board: () => j<any[]>('/api/board'),
  keywords: () => j<any[]>('/api/keywords'),
  addKeyword: (term: string, priority = 1) => j('/api/keywords', { method: 'POST', body: JSON.stringify({ term, priority }) }),
  removeKeyword: (id: number) => j(`/api/keywords/${id}`, { method: 'DELETE' }),
  captureAll: () => j('/api/serp/capture', { method: 'POST' }),
  captureOne: (id: number) => j(`/api/serp/capture/${id}`, { method: 'POST' }),

  urls: (classification?: string) => j<any[]>(`/api/urls${classification ? `?classification=${classification}` : ''}`),
  patchUrl: (id: number, body: any) => j(`/api/urls/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  classifyUrl: (id: number) => j(`/api/urls/${id}/classify`, { method: 'POST' }),

  assets: () => j<any[]>('/api/assets'),
  addAsset: (b: any) => j('/api/assets', { method: 'POST', body: JSON.stringify(b) }),
  patchAsset: (id: number, b: any) => j(`/api/assets/${id}`, { method: 'PATCH', body: JSON.stringify(b) }),
  removeAsset: (id: number) => j(`/api/assets/${id}`, { method: 'DELETE' }),

  content: (status?: string) => j<any[]>(`/api/content${status ? `?status=${status}` : ''}`),
  contentOne: (id: number) => j<any>(`/api/content/${id}`),
  generate: (b: any) => j<any>('/api/content/generate', { method: 'POST', body: JSON.stringify(b) }),
  patchContent: (id: number, b: any) => j(`/api/content/${id}`, { method: 'PATCH', body: JSON.stringify(b) }),
  deleteContent: (id: number) => j(`/api/content/${id}`, { method: 'DELETE' }),

  work: (status?: string) => j<any[]>(`/api/work${status ? `?status=${status}` : ''}`),
  addWork: (b: any) => j('/api/work', { method: 'POST', body: JSON.stringify(b) }),
  patchWork: (id: number, b: any) => j(`/api/work/${id}`, { method: 'PATCH', body: JSON.stringify(b) }),

  alerts: (unack = false) => j<any[]>(`/api/alerts${unack ? '?unack=1' : ''}`),
  ackAlert: (id: number) => j(`/api/alerts/${id}/ack`, { method: 'POST' }),

  strategy: () => j<any>('/api/strategy'),
};
