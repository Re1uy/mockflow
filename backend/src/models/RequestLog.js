import mongoose from 'mongoose';

const requestLogSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  endpointId: { type: mongoose.Schema.Types.ObjectId, ref: 'Endpoint', required: true },
  method: { type: String, required: true },
  path: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

requestLogSchema.index({ projectId: 1, timestamp: -1 });

export default mongoose.model('RequestLog', requestLogSchema);
