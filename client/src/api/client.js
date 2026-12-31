import { mockRequest } from './mocks.js';

// ===================================================================
// The ONE way the client talks to the server.
//   const restaurants = await api('/api/restaurants')
//   const order = await api('/api/orders', { method: 'POST', body: cart })
// With VITE_USE_MOCKS=true it answers from seed data instead, so React
// work (Sprints 1-5) never waits on the back end.
// ===================================================================
const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== 'false';
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

export async function api(path, { method = 'GET', body, token, signal } = {}) {
  if (USE_MOCKS) return mockRequest(path, { method, body });

  const res = await fetch(`${API_URL}${path}`, {
    method,
    signal,
    headers: {
      ...(body ? { 'content-type': 'application/json' } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(json.error ?? `Request failed (${res.status})`);
    error.status = res.status;
    error.story = json.story; // a 501 tells you which ticket builds this route
    throw error;
  }
  return json.data;
}

export const usingMocks = USE_MOCKS;
