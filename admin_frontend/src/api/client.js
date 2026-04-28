// Punkt admin uchun API client. JWT token localStorage'da.

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '');
const TOKEN_KEY = 'ssmart_pickup_admin_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

function extractError(payload, fallback) {
  if (!payload) return fallback;
  if (typeof payload === 'string') return payload;
  const detail = payload.detail ?? payload.message;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail.map((e) => e?.msg || JSON.stringify(e)).join('; ');
  }
  return fallback;
}

async function request(path, { method = 'GET', body, headers = {} } = {}) {
  const token = getToken();
  const finalHeaders = { ...headers };
  if (token) finalHeaders.Authorization = `Bearer ${token}`;
  if (body !== undefined) finalHeaders['Content-Type'] = 'application/json';

  const res = await fetch(`${API_BASE}/api${path}`, {
    method,
    headers: finalHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  const ct = res.headers.get('content-type') || '';
  const payload = ct.includes('application/json') ? await res.json() : await res.text();

  if (!res.ok) {
    throw new ApiError(extractError(payload, res.statusText), res.status);
  }
  return payload;
}

export const authApi = {
  login: (email, password) =>
    request('/users/login', { method: 'POST', body: { email, password } }),
  me: () => request('/users/me'),
};

export const pickupApi = {
  myPoint: () => request('/pickup-points/my'),
};

export { API_BASE };
