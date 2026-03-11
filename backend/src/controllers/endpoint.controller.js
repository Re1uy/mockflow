import Endpoint from '../models/Endpoint.js';
import Project from '../models/Project.js';
import normalizePath from '../utils/normalizePath.js';
import asyncHandler from '../utils/asyncHandler.js';

const METHODS = ['GET', 'POST', 'PUT', 'DELETE'];

function validateBody(body) {
  const { method, path, statusCode, responseBody, delayMs } = body;
  if (method && !METHODS.includes(method)) return 'Invalid HTTP method';
  if (path !== undefined && !path?.trim()) return 'Path is required';
  if (statusCode !== undefined && (statusCode < 100 || statusCode > 599)) return 'Status code must be 100-599';
  if (delayMs !== undefined && (delayMs < 0 || delayMs > 10000)) return 'Delay must be 0-10000ms';
  if (responseBody !== undefined) {
    try {
      if (typeof responseBody === 'string') JSON.parse(responseBody);
    } catch {
      return 'Invalid JSON in responseBody';
    }
  }
  return null;
}

async function verifyProjectOwnership(projectId, userId) {
  return Project.findOne({ _id: projectId, userId });
}

export const list = asyncHandler(async (req, res) => {
  const project = await verifyProjectOwnership(req.params.projectId, req.user.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  const endpoints = await Endpoint.find({ projectId: project._id }).sort({ createdAt: -1 });
  res.json({ endpoints });
});

export const create = asyncHandler(async (req, res) => {
  const project = await verifyProjectOwnership(req.params.projectId, req.user.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const { method, path, statusCode, responseBody, delayMs } = req.body;
  if (!method || !path) return res.status(400).json({ error: 'Method and path are required' });

  const err = validateBody(req.body);
  if (err) return res.status(400).json({ error: err });

  const normalized = normalizePath(path);
  const parsed = typeof responseBody === 'string' ? JSON.parse(responseBody) : responseBody;

  try {
    const endpoint = await Endpoint.create({
      projectId: project._id,
      method,
      path: normalized,
      statusCode: statusCode ?? 200,
      responseBody: parsed ?? null,
      delayMs: delayMs ?? 0,
    });
    res.status(201).json({ endpoint });
  } catch (e) {
    if (e.code === 11000) {
      return res.status(409).json({ error: 'Endpoint with this method and path already exists' });
    }
    throw e;
  }
});

export const update = asyncHandler(async (req, res) => {
  const endpoint = await Endpoint.findById(req.params.endpointId);
  if (!endpoint) return res.status(404).json({ error: 'Endpoint not found' });

  const project = await verifyProjectOwnership(endpoint.projectId, req.user.id);
  if (!project) return res.status(404).json({ error: 'Endpoint not found' });

  const err = validateBody(req.body);
  if (err) return res.status(400).json({ error: err });

  const { method, path, statusCode, responseBody, delayMs } = req.body;
  if (method !== undefined) endpoint.method = method;
  if (path !== undefined) endpoint.path = normalizePath(path);
  if (statusCode !== undefined) endpoint.statusCode = statusCode;
  if (responseBody !== undefined) {
    endpoint.responseBody = typeof responseBody === 'string' ? JSON.parse(responseBody) : responseBody;
  }
  if (delayMs !== undefined) endpoint.delayMs = delayMs;
  endpoint.updatedAt = new Date();

  try {
    await endpoint.save();
    res.json({ endpoint });
  } catch (e) {
    if (e.code === 11000) {
      return res.status(409).json({ error: 'Endpoint with this method and path already exists' });
    }
    throw e;
  }
});

export const remove = asyncHandler(async (req, res) => {
  const endpoint = await Endpoint.findById(req.params.endpointId);
  if (!endpoint) return res.status(404).json({ error: 'Endpoint not found' });

  const project = await verifyProjectOwnership(endpoint.projectId, req.user.id);
  if (!project) return res.status(404).json({ error: 'Endpoint not found' });

  await endpoint.deleteOne();
  res.json({ message: 'Endpoint deleted' });
});
