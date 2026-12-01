import 'dotenv/config';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import bcrypt from 'bcryptjs';
import { initSchema, get, run } from '../db.js';
import { seedInitialData } from '../seed.js';

async function main() {
  initSchema();
  seedInitialData();

  let name = process.env.ADMIN_NAME || 'Studio Administrator';
  let email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  let password = process.env.ADMIN_INITIAL_PASSWORD || '';

  if (!email || !password) {
    const rl = readline.createInterface({ input, output });
    if (!email) {
      email = (await rl.question('Admin Email: ')).trim().toLowerCase();
    }
    if (!password) {
      password = await rl.question('Admin Password (min 8 chars): ');
    }
    const customName = await rl.question(`Admin Name [${name}]: `);
    if (customName.trim()) name = customName.trim();
    rl.close();
  }

  if (!email || !email.includes('@')) {
    console.error('Error: Valid admin email is required.');
    process.exit(1);
  }
  if (!password || password.length < 8) {
    console.error('Error: Admin password must be at least 8 characters.');
    process.exit(1);
  }

  const hash = await bcrypt.hash(password, 12);
  const existing = get('SELECT id, role FROM users WHERE lower(email) = lower(?)', [email]);

  if (existing) {
    run(
      'UPDATE users SET name = ?, password_hash = ?, role = ?, status = ? WHERE id = ?',
      [name, hash, 'admin', 'active', existing.id]
    );
    console.log(`Updated existing account ${email} as active administrator.`);
  } else {
    run(
      'INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)',
      [name, email, hash, 'admin', 'active']
    );
    console.log(`Created administrator account: ${email}`);
  }
}

main().catch((err) => {
  console.error('Failed to initialize admin:', err);
  process.exit(1);
});
