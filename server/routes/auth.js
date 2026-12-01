import express from 'express';
import bcrypt from 'bcryptjs';
import { get, run } from '../db.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = express.Router();

function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone || '',
    role: row.role,
    campusRole: row.campus_role || '',
    status: row.status,
    createdAt: row.created_at,
  };
}

// Customer Registration (strictly creates role = 'customer')
router.post('/auth/register', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const phone = String(req.body.phone || '').trim();
    const password = String(req.body.password || '');

    if (!name || !email || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid name and email address are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const existing = get('SELECT id FROM users WHERE lower(email) = lower(?)', [email]);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const hash = await bcrypt.hash(password, 10);
    const result = run(
      'INSERT INTO users (name, email, phone, password_hash, role, status) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, phone, hash, 'customer', 'active']
    );

    const created = get('SELECT * FROM users WHERE id = ?', [result.lastInsertRowid]);
    const token = signToken(created);
    return res.status(201).json({ token, user: sanitizeUser(created) });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

// Customer Login (verifies against database password hash)
router.post('/auth/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = get('SELECT * FROM users WHERE lower(email) = lower(?)', [email]);
    if (!user) {
      return res.status(401).json({ error: 'Incorrect email or password.' });
    }
    if (user.status !== 'active') {
      return res.status(403).json({ error: 'Your account is currently suspended.' });
    }

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(401).json({ error: 'Incorrect email or password.' });
    }

    const token = signToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

// Check whether at least one admin account has been initialized
router.get('/admin/setup-status', (_req, res) => {
  const row = get("SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin'");
  return res.json({ hasAdmin: (row?.cnt || 0) > 0 });
});

// Secure First-Admin Initialization (permanently locks once any admin exists)
router.post('/admin/setup', async (req, res) => {
  try {
    const existingAdmin = get("SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin'");
    if ((existingAdmin?.cnt || 0) > 0) {
      return res.status(403).json({
        error: 'Administrator account is already initialized. Public admin registration is disabled.',
      });
    }

    const name = String(req.body.name || 'Studio Administrator').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!name || !email || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid administrator name and email are required.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Administrator password must be at least 8 characters.' });
    }

    const clash = get('SELECT id FROM users WHERE lower(email) = lower(?)', [email]);
    const hash = await bcrypt.hash(password, 12);

    let adminId;
    if (clash) {
      run(
        'UPDATE users SET name = ?, password_hash = ?, role = ?, status = ? WHERE id = ?',
        [name, hash, 'admin', 'active', clash.id]
      );
      adminId = clash.id;
    } else {
      const result = run(
        'INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)',
        [name, email, hash, 'admin', 'active']
      );
      adminId = result.lastInsertRowid;
    }

    const admin = get('SELECT * FROM users WHERE id = ?', [adminId]);
    const token = signToken(admin);
    return res.status(201).json({ token, admin: sanitizeUser(admin) });
  } catch (err) {
    console.error('Admin setup error:', err);
    return res.status(500).json({ error: 'Failed to initialize administrator account.' });
  }
});

// Admin Login (strictly checks role === 'admin')
router.post('/admin/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Administrator email and password are required.' });
    }

    const user = get('SELECT * FROM users WHERE lower(email) = lower(?)', [email]);
    if (!user) {
      return res.status(401).json({ error: 'Incorrect administrator email or password.' });
    }

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(401).json({ error: 'Incorrect administrator email or password.' });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied: Administrator privileges required.' });
    }
    if (user.status !== 'active') {
      return res.status(403).json({ error: 'Administrator account is disabled.' });
    }

    const token = signToken(user);
    return res.json({ token, admin: sanitizeUser(user) });
  } catch (err) {
    console.error('Admin login error:', err);
    return res.status(500).json({ error: 'Administrator login failed.' });
  }
});

// Authenticated profile fetch
router.get('/auth/me', requireAuth, (req, res) => {
  return res.json({ user: sanitizeUser(req.user) });
});

// Update profile
router.put('/auth/profile', requireAuth, (req, res) => {
  const name = String(req.body.name || req.user.name).trim();
  const email = String(req.body.email || req.user.email).trim().toLowerCase();
  const phone = String(req.body.phone ?? req.user.phone ?? '').trim();
  const campusRole = String(req.body.campusRole ?? req.user.campus_role ?? '').trim();

  if (!name || !email.includes('@')) {
    return res.status(400).json({ error: 'Valid name and email are required.' });
  }

  const clash = get('SELECT id FROM users WHERE lower(email) = lower(?) AND id != ?', [
    email,
    req.user.id,
  ]);
  if (clash) {
    return res.status(409).json({ error: 'Email is already in use by another account.' });
  }

  run('UPDATE users SET name = ?, email = ?, phone = ?, campus_role = ? WHERE id = ?', [
    name,
    email,
    phone,
    campusRole,
    req.user.id,
  ]);
  const updated = get('SELECT * FROM users WHERE id = ?', [req.user.id]);
  return res.json({ user: sanitizeUser(updated) });
});

// Change password
router.put('/auth/password', requireAuth, async (req, res) => {
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');

  if (!currentPassword || newPassword.length < 8) {
    return res
      .status(400)
      .json({ error: 'Current password and a new password (min 8 chars) are required.' });
  }

  const fullUser = get('SELECT * FROM users WHERE id = ?', [req.user.id]);
  const ok = await bcrypt.compare(currentPassword, fullUser.password_hash);
  if (!ok) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }

  const hash = await bcrypt.hash(newPassword, 10);
  run('UPDATE users SET password_hash = ? WHERE id = ?', [hash, req.user.id]);
  return res.json({ ok: true, message: 'Password updated successfully.' });
});

export default router;
