import { apiFetch } from './api.js';

export const getProjects = () => apiFetch('/projects');
export const getProjectById = (id) => apiFetch(`/projects/${id}`);
export const createProject = (data) => apiFetch('/projects', { method: 'POST', body: data });
export const updateProject = (id, data) => apiFetch(`/projects/${id}`, { method: 'PUT', body: data });
