import RequestLog from '../models/RequestLog.js';
import Project from '../models/Project.js';
import asyncHandler from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ _id: req.params.projectId, userId: req.user.id });
  if (!project) return res.status(404).json({ error: 'Project not found' });
  const logs = await RequestLog.find({ projectId: project._id })
    .sort({ timestamp: -1 })
    .limit(100);
  res.json({ logs });
});
