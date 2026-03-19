import { apiFetch } from './api.js';

export const getPlots = (filters = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => { if (v !== '' && v !== null && v !== undefined) params.append(k, v); });
  const qs = params.toString();
  return apiFetch(`/plots${qs ? `?${qs}` : ''}`);
};

export const getPlotById = (id) => apiFetch(`/plots/${id}`);

export const updatePlotStatus = (id, status) =>
  apiFetch(`/plots/${id}/status`, { method: 'PATCH', body: { status } });

export const createPlot = (data) =>
  apiFetch('/plots', { method: 'POST', body: data });

export const getLegalInfo = (plotId) => apiFetch(`/legal/${plotId}`);

export const saveLegalInfo = (plotId, data, legalId = null) =>
  legalId
    ? apiFetch(`/legal/${legalId}`, { method: 'PUT', body: data })
    : apiFetch('/legal', { method: 'POST', body: { plot_id: plotId, ...data } });
