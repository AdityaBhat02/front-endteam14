import { apiFetch } from './api.js';

export const getBookings = (userId = null) =>
  apiFetch(`/bookings${userId ? `?user_id=${userId}` : ''}`);

export const getBuilderBookings = (projectId) =>
  apiFetch(`/bookings/builder/${projectId}`);

export const createBooking = (userId, plotId) =>
  apiFetch('/bookings', { method: 'POST', body: { user_id: userId, plot_id: plotId } });

export const updateBookingStatus = (id, status) =>
  apiFetch(`/bookings/${id}/status`, { method: 'PATCH', body: { status } });
