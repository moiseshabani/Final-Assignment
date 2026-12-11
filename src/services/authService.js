import { request, ApiError } from './api.js';

// Each function maps to one backend endpoint. See API contract in the README notes.
export const authService = {
  signup: ({ name, email, password }) =>
    request('/auth/signup', { method: 'POST', body: { name, email, password } }),

  login: ({ email, password }) =>
    request('/auth/login', { method: 'POST', body: { email, password } }),

  logout: () => request('/auth/logout', { method: 'POST' }),

  // Restores the session on page load. Returns null when not logged in.
  async me() {
    try {
      return await request('/auth/me');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return null;
      throw err;
    }
  },
};
