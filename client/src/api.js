const BASE = import.meta.env.VITE_API_URL || '/api';
const get = (k) => localStorage.getItem(k);

export const saveTokens = ({ accessToken, refreshToken }) => {
  localStorage.setItem('mb_access', accessToken);
  localStorage.setItem('mb_refresh', refreshToken);
};
export const clearTokens = () => { localStorage.removeItem('mb_access'); localStorage.removeItem('mb_refresh'); };
export const hasToken = () => !!get('mb_access');

let refreshing = null;
const refreshTokens = () => {
  if (!refreshing) {
    refreshing = fetch(`${BASE}/auth/refresh`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: get('mb_refresh') }),
    })
      .then(async (r) => { if (!r.ok) throw new Error('refresh failed'); saveTokens(await r.json()); return true; })
      .catch(() => { clearTokens(); return false; })
      .finally(() => { refreshing = null; });
  }
  return refreshing;
};

export async function api(path, { method = 'GET', body } = {}) {
  const run = () => fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(get('mb_access') ? { Authorization: `Bearer ${get('mb_access')}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let res = await run();
  if (res.status === 401 && get('mb_refresh') && !path.startsWith('/auth/')) {
    if (await refreshTokens()) res = await run();
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const err = new Error(data.message || 'Something went wrong'); err.status = res.status; throw err; }
  return data;
}
