import jwt from 'jsonwebtoken';
import { get } from '../db.js';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('JWT_SECRET environment variable is missing or too short.');
  }
  return secret;
}

export function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    const user = get(
      'SELECT id, name, email, phone, role, campus_role, status, created_at FROM users WHERE id = ?',
      [payload.id]
    );
    if (!user) {
      return res.status(401).json({ error: 'Account no longer exists' });
    }
    if (user.status !== 'active') {
      return res.status(403).json({ error: 'Account is suspended' });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session token' });
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Administrator authorization required' });
  }
  next();
}

export function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
  if (!token) return next();

  try {
    const payload = jwt.verify(token, getJwtSecret());
    const user = get(
      'SELECT id, name, email, phone, role, campus_role, status FROM users WHERE id = ?',
      [payload.id]
    );
    if (user && user.status === 'active') {
      req.user = user;
    }
  } catch {
    // Ignore invalid optional token
  }
  next();
}
