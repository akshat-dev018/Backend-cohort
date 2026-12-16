export const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:3000';

export const GOOGLE_AUTH_URL = `${API_BASE_URL}/auth/google`;

async function requestAuth(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    const text = await response.text();
    data = text ? { message: text } : null;
  }

  return {
    ok: response.ok,
    status: response.status,
    data,
  };
}

export function fetchCurrentUser() {
  return requestAuth('/auth/me', { method: 'GET' });
}

export function logoutUser() {
  return requestAuth('/auth/logout', { method: 'POST' });
}
