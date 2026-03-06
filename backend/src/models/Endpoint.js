import mongoose from 'mongoose';

const endpointSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  method: { type: String, required: true, enum: ['GET', 'POST', 'PUT', 'DELETE'] },
  path: { type: String, required: true },
  statusCode: { type: Number, default: 200, min: 100, max: 599 },
  responseBody: { type: mongoose.Schema.Types.Mixed, default: null },
  delayMs: { type: Number, default: 0, min: 0, max: 10000 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

endpointSchema.index({ projectId: 1, method: 1, path: 1 }, { unique: true });

export default mongoose.model('Endpoint', endpointSchema);
