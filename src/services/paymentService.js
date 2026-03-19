import { apiFetch } from './api.js';

export const getPayments = (bookingId = null) =>
  apiFetch(`/payments${bookingId ? `?booking_id=${bookingId}` : ''}`);

export const createPayment = (bookingId, amount, paymentMethod) =>
  apiFetch('/payments', { method: 'POST', body: { booking_id: bookingId, amount, payment_method: paymentMethod } });

export const updatePaymentStatus = (id, status) =>
  apiFetch(`/payments/${id}/status`, { method: 'PATCH', body: { status } });
