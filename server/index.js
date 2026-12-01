import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import { initSchema } from './db.js';
import { seedInitialData } from './seed.js';
import { uploadDir } from './middleware/upload.js';
import authRoutes from './routes/auth.js';
import storefrontRoutes from './routes/storefront.js';
import customerRoutes from './routes/customer.js';
import adminRoutes from './routes/admin.js';

initSchema();
seedInitialData();

const app = express();
const port = Number(process.env.PORT || 5000);

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://127.0.0.1:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '4mb' }));

// Persistent uploaded images
app.use('/uploads', express.static(uploadDir));

// API Routes
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'mindful-memories-api' }));
app.use('/api', authRoutes);
app.use('/api', storefrontRoutes);
app.use('/api', customerRoutes);
app.use('/api', adminRoutes);

// Production SPA static serving when built
const distDir = path.resolve('./dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^(?!\/api|\/uploads).*/, (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// Multer & global error handler
app.use((err, _req, res, _next) => {
  if (err) {
    return res.status(400).json({ error: err.message || 'Request failed.' });
  }
  return res.status(500).json({ error: 'Internal server error.' });
});

app.listen(port, '127.0.0.1', () => {
  console.log(`Mindful Memories API & Server running at http://127.0.0.1:${port}`);
});
