import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';

function signToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

export const signup = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }
  const normalized = email.toLowerCase().trim();
  const passwordHash = await bcrypt.hash(password, 10);
  try {
    const user = await User.create({ email: normalized, passwordHash });
    res.status(201).json({ token: signToken(user._id), user });
  } catch (e) {
    if (e.code === 11000) {
      return res.status(409).json({ error: 'Email already registered' });
    }
    throw e;
  }
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  const DUMMY_HASH = '$2a$10$QW3ZmhHAP.R4r07n/dIaUumLRms4dafbKz7EV9Zqo6Rwt.WhUA5g.';
  const user = await User.findOne({ email: email.toLowerCase().trim() });
  const valid = await bcrypt.compare(password, user?.passwordHash || DUMMY_HASH);
  if (!user || !valid) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  res.json({ token: signToken(user._id), user });
});

export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user });
});
