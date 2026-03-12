import mongoose from 'mongoose';
import Endpoint from '../models/Endpoint.js';
import Project from '../models/Project.js';
import RequestLog from '../models/RequestLog.js';
import normalizePath from '../utils/normalizePath.js';
import asyncHandler from '../utils/asyncHandler.js';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const handle = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    return res.status(404).json({ error: 'Endpoint not found' });
  }

  const project = await Project.findById(projectId);
  if (!project) return res.status(404).json({ error: 'Endpoint not found' });

  const rawPath = '/' + (req.params[0] || '');
  const normalized = normalizePath(rawPath);

  const endpoint = await Endpoint.findOne({
    projectId: project._id,
    method: req.method,
    path: normalized,
  });

  if (!endpoint) return res.status(404).json({ error: 'Endpoint not found' });

  if (endpoint.delayMs > 0) await delay(endpoint.delayMs);

  RequestLog.create({
    projectId: project._id,
    endpointId: endpoint._id,
    method: req.method,
    path: normalized,
  }).catch(() => {});

  res.status(endpoint.statusCode).json(endpoint.responseBody);
});
