import { apiFetch } from './api.js';

export const getAnalyticsSummary = () => apiFetch('/analytics/summary');
export const getProjectAnalytics = () => apiFetch('/analytics/projects');
export const getTransactionLogs = (userId = null, limit = 50) =>
  apiFetch(`/transactions?limit=${limit}${userId ? `&user_id=${userId}` : ''}`);
