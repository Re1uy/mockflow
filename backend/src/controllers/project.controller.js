import Project from '../models/Project.js';
import Endpoint from '../models/Endpoint.js';
import RequestLog from '../models/RequestLog.js';
import asyncHandler from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const projects = await Project.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.json({ projects });
});

export const create = asyncHandler(async (req, res) => {
  const { name } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'Project name is required' });
  const project = await Project.create({ userId: req.user.id, name: name.trim() });
  res.status(201).json({ project });
});

export const get = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ _id: req.params.projectId, userId: req.user.id });
  if (!project) return res.status(404).json({ error: 'Project not found' });
  res.json({ project });
});

export const remove = asyncHandler(async (req, res) => {
  const project = await Project.findOneAndDelete({ _id: req.params.projectId, userId: req.user.id });
  if (!project) return res.status(404).json({ error: 'Project not found' });
  await Endpoint.deleteMany({ projectId: project._id });
  await RequestLog.deleteMany({ projectId: project._id });
  res.json({ message: 'Project deleted' });
});
