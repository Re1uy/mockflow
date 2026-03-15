import { api } from './client.js';

export const listEndpoints = (projectId) =>
  api(`/api/projects/${projectId}/endpoints`);

export const createEndpoint = (projectId, data) =>
  api(`/api/projects/${projectId}/endpoints`, { method: 'POST', body: JSON.stringify(data) });

export const updateEndpoint = (endpointId, data) =>
  api(`/api/endpoints/${endpointId}`, { method: 'PUT', body: JSON.stringify(data) });

export const deleteEndpoint = (endpointId) =>
  api(`/api/endpoints/${endpointId}`, { method: 'DELETE' });

export const getProjectLogs = (projectId) =>
  api(`/api/projects/${projectId}/logs`);
