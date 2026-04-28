// Live backend API client.
// Base URL .env (VITE_API_URL) yoki default localhost:8000 dan olinadi.

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '');
const TOKEN_KEY = 'ssmart_admin_token';

export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export const setToken = (token) => sessionStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => sessionStorage.removeItem(TOKEN_KEY);

// Backend rasm URL'ini absolyut qilib qaytaradi
export const resolveImage = (url) => {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url;
  if (url.startsWith('/uploads/')) return `${API_BASE}${url}`;
  return url;
};

class ApiError extends Error {
  constructor(message, status, payload) {
    super(message);
    this.status = status;
    this.payload = payload;
  }
}

async function request(path, { method = 'GET', body, headers = {}, isForm = false } = {}) {
  const token = getToken();
  const finalHeaders = { ...headers };
  if (token) finalHeaders.Authorization = `Bearer ${token}`;
  if (!isForm && body !== undefined) finalHeaders['Content-Type'] = 'application/json';

  const res = await fetch(`${API_BASE}/api${path}`, {
    method,
    headers: finalHeaders,
    body: isForm ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  const contentType = res.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await res.json() : await res.text();

  if (!res.ok) {
    const message = extractErrorMessage(payload, res.statusText);
    throw new ApiError(message, res.status, payload);
  }
  return payload;
}

function extractErrorMessage(payload, fallback = 'Request failed') {
  if (!payload) return fallback;
  if (typeof payload === 'string') return payload;
  const detail = payload.detail ?? payload.message;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    // FastAPI validation error: [{loc, msg, type}, ...]
    return detail
      .map((e) => (typeof e === 'string' ? e : e?.msg || JSON.stringify(e)))
      .join('; ');
  }
  if (detail && typeof detail === 'object') return JSON.stringify(detail);
  return fallback;
}

// ===== AUTH =====
export const authApi = {
  login: (email, password) =>
    request('/users/login', { method: 'POST', body: { email, password } }),
  me: () => request('/users/me'),
  // Telegram bot orqali OTP login (asosiy)
  telegramOtpStart: () => request('/users/telegram-otp/start', { method: 'POST' }),
  telegramOtpStatus: (token) => request(`/users/telegram-otp/status?token=${encodeURIComponent(token)}`),
  telegramOtpVerify: (token, code) => request('/users/telegram-otp/verify', { method: 'POST', body: { token, code } }),
};

// ===== PRODUCTS =====
export const productsApi = {
  list: () => request('/products'),
  get: (id) => request(`/products/${id}`),
  create: (data) => request('/products', { method: 'POST', body: data }),
  update: (id, data) => request(`/products/${id}`, { method: 'PUT', body: data }),
  delete: (id) => request(`/products/${id}`, { method: 'DELETE' }),
  toggleSale: (id) => request(`/products/${id}/toggle-sale`, { method: 'POST' }),
};

// ===== BANNERS =====
export const bannersApi = {
  list: () => request('/banners'),
  create: (data) => request('/banners', { method: 'POST', body: data }),
  update: (id, data) => request(`/banners/${id}`, { method: 'PUT', body: data }),
  delete: (id) => request(`/banners/${id}`, { method: 'DELETE' }),
  toggleActive: (id) => request(`/banners/${id}/toggle-active`, { method: 'POST' }),
};

// ===== PICKUP POINTS =====
export const pickupPointsApi = {
  list: (onlyActive = false) => request(`/pickup-points${onlyActive ? '?only_active=true' : ''}`),
  create: (data) => request('/pickup-points', { method: 'POST', body: data }),
  update: (id, data) => request(`/pickup-points/${id}`, { method: 'PUT', body: data }),
  delete: (id) => request(`/pickup-points/${id}`, { method: 'DELETE' }),
  // Punktga biriktirilgan admin
  getAdmin: (id) => request(`/pickup-points/${id}/admin`),
  createAdmin: (id, data) => request(`/pickup-points/${id}/admin`, { method: 'POST', body: data }),
  updateAdmin: (id, data) => request(`/pickup-points/${id}/admin`, { method: 'PUT', body: data }),
  deleteAdmin: (id) => request(`/pickup-points/${id}/admin`, { method: 'DELETE' }),
};

// ===== UPLOAD =====
export const uploadApi = {
  image: async (file) => {
    const fd = new FormData();
    fd.append('file', file);
    const res = await request('/upload/image', { method: 'POST', body: fd, isForm: true });
    return res.url;
  },
};

export { ApiError, API_BASE };
