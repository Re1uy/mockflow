import { api } from './client.js';

export const signup = (email, password) =>
  api('/api/auth/signup', { method: 'POST', body: JSON.stringify({ email, password }) });

export const login = (email, password) =>
  api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });

export const getMe = () => api('/api/auth/me');
