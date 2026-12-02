import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import partsRoutes from './routes/parts.js';
import adminRoutes from './routes/admin.js';
import catalogRoutes from './routes/catalog.js';
import tireRoutes from './routes/tires.js';
import { limitMiddleware } from './services/rateLimit.js';

export const app = express();

// behind Render/Railway the real visitor IP is in a header; only trust it when told to
if (config.trustProxy) app.set('trust proxy', config.trustProxy);
app.disable('x-powered-by');

// only our own website may call the API from a browser (all allowed when CORS_ORIGIN is empty)
app.use(cors({ origin: config.corsOrigins.length ? config.corsOrigins : true }));
app.use(express.json({ limit: '100kb' }));

// general limit against bots hammering the server: 120 requests per minute per visitor
app.use('/api', limitMiddleware({ max: 120, windowMs: 60 * 1000, message: 'Previše zahtjeva, usporite.' }));

app.use('/api', partsRoutes);
app.use('/api', tireRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/catalog', catalogRoutes);
app.use('/api', (req, res) => res.status(404).json({ error: 'not found' }));

// In production, this server also serves the built website (client/dist),
// so the whole shop runs as one service. Every non-API address gets index.html,
// so links like /kontakt or /dijelovi?q=filter work when opened directly.
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../client/dist');
if (fs.existsSync(path.join(dist, 'index.html'))) {
  app.use(express.static(dist, { index: false, maxAge: '7d' }));
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}
