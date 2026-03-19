import { apiFetch } from './api.js';

export const login = (email, password) =>
  apiFetch('/auth/login', { method: 'POST', body: { email, password } });

export const register = (name, email, password, role = 'CUSTOMER', phone = null) =>
  apiFetch('/auth/register', { method: 'POST', body: { name, email, password, role, phone } });
