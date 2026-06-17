import { resolveApiUrl } from './apiBase';

export const USER_TOKEN_KEY = 'aio_user_token';

async function parseResponse(response) {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { error: text.slice(0, 240) || `HTTP ${response.status}` };
  }
}

export async function userFetch(path, { method = 'GET', body, token } = {}) {
  const authToken = token || (typeof window !== 'undefined' ? localStorage.getItem(USER_TOKEN_KEY) : '');
  const response = await fetch(resolveApiUrl(path), {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await parseResponse(response);
  if (!response.ok) throw new Error(data.error || data.message || `Request failed (${response.status})`);
  return data;
}

export async function registerUser(payload) {
  return userFetch('/api/auth/register', { method: 'POST', body: payload });
}

export async function verifyEmail(token) {
  return userFetch('/api/auth/verify-email', { method: 'POST', body: { token } });
}

export async function loginUser(email, password) {
  return userFetch('/api/auth/login', { method: 'POST', body: { email, password } });
}

export async function forgotPassword(email) {
  return userFetch('/api/auth/forgot-password', { method: 'POST', body: { email } });
}

export async function resetPassword(token, password) {
  return userFetch('/api/auth/reset-password', { method: 'POST', body: { token, password } });
}

export async function getProfile(token) {
  return userFetch('/api/user/profile', { token });
}

export async function getDashboardHistory(token) {
  return userFetch('/api/user/dashboard-history', { token });
}

export async function savePasswordHistory(payload, token) {
  return userFetch('/api/history/save-password-history', { method: 'POST', body: payload, token });
}

export async function saveToolHistory(payload, token) {
  return userFetch('/api/history/save-tool-history', { method: 'POST', body: payload, token });
}

export async function getToolHistory(toolName, token) {
  return userFetch(`/api/history/tool-history/${encodeURIComponent(toolName)}`, { token });
}
