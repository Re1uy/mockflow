import { api } from './client.js';

export const listProjects = () => api('/api/projects');

export const createProject = (name) =>
  api('/api/projects', { method: 'POST', body: JSON.stringify({ name }) });

export const getProject = (id) => api(`/api/projects/${id}`);

export const deleteProject = (id) => api(`/api/projects/${id}`, { method: 'DELETE' });
