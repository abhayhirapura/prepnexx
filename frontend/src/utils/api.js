export function backendUrl() {
  const configured = process.env.NEXT_PUBLIC_BACKEND_URL;
  if (configured) return configured;
  if (process.env.NODE_ENV === 'production') throw new Error('The PrepNexx API URL is not configured.');
  return 'http://localhost:5000';
}

export function socketUrl() {
  return process.env.NEXT_PUBLIC_SOCKET_URL || backendUrl();
}

export async function apiFetch(endpoint, options = {}, getToken) {
  const base = new URL(backendUrl());
  const url = new URL(endpoint, base);
  if (url.origin !== base.origin || !url.pathname.startsWith('/api/')) {
    throw new Error('Invalid PrepNexx API endpoint.');
  }

  const headers = new Headers(options.headers);
  headers.delete('Authorization');
  if (typeof options.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  async function send(refresh) {
    if (getToken) {
      const token = await getToken(refresh ? { skipCache: true } : undefined);
      if (!token) throw new Error('Sign in to continue.');
      headers.set('Authorization', `Bearer ${token}`);
    }
    try {
      return await fetch(url, { ...options, headers, redirect: 'error' });
    } catch (error) {
      if (error.name === 'AbortError') throw error;
      throw new Error('Unable to reach the PrepNexx API. Check your connection and try again.', { cause: error });
    }
  }

  let response = await send(false);
  if (getToken && response.status === 401 && !(options.body instanceof ReadableStream)) {
    const result = await response.clone().json().catch(() => null);
    if (result?.code === 'INVALID_TOKEN') response = await send(true);
  }
  return response;
}
