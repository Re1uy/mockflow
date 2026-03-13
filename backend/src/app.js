import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';
import projectRoutes from './routes/project.routes.js';
import endpointRoutes from './routes/endpoint.routes.js';
import logRoutes from './routes/log.routes.js';
import mockRoutes from './routes/mock.routes.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api', endpointRoutes);
app.use('/api/projects', logRoutes);
app.use('/mock', mockRoutes);

app.use(errorHandler);

export default app;
