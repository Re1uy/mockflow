import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Project from '../models/Project.js';
import Endpoint from '../models/Endpoint.js';

async function seed() {
  await connectDB();

  await User.deleteMany({});
  await Project.deleteMany({});
  await Endpoint.deleteMany({});

  const passwordHash = await bcrypt.hash('password123', 10);
  const user = await User.create({ email: 'demo@mockflow.dev', passwordHash });

  const project = await Project.create({ userId: user._id, name: 'Demo API' });

  await Endpoint.create({
    projectId: project._id,
    method: 'GET',
    path: '/api/products',
    statusCode: 200,
    delayMs: 500,
    responseBody: [
      { id: 1, name: 'PS5', price: 499 },
      { id: 2, name: 'Switch', price: 299 },
    ],
  });

  await Endpoint.create({
    projectId: project._id,
    method: 'GET',
    path: '/api/error',
    statusCode: 500,
    responseBody: { error: 'Internal Server Error' },
  });

  console.log('Seed complete');
  console.log(`  User: demo@mockflow.dev / password123`);
  console.log(`  Project: ${project.name} (${project._id})`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
