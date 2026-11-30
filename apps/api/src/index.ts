import dotenv from 'dotenv';
import path from 'path';

// Load .env before any other imports so environment variables are populated
dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import express from 'express';
import cors from 'cors';
import trainsRouter from './routes/trains.js';
import weatherRouter from './routes/weather.js';
import elevationRouter from './routes/elevation.js';
import geoRouter from './routes/geo.js';
import sharesRouter from './routes/shares.js';
import favouritesRouter from './routes/favourites.js';

const app = express();
const PORT = process.env.PORT || 3001;
const rawCorsOrigin = (process.env.CORS_ORIGIN || '').trim();
const allowedOrigins = rawCorsOrigin && rawCorsOrigin !== '*'
  ? rawCorsOrigin.split(',').map(o => o.trim()).filter(Boolean)
  : null;

app.set('trust proxy', 1);
app.use(cors(allowedOrigins && allowedOrigins.length > 0 ? { origin: allowedOrigins } : undefined));
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Root & Health check
app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'RailGaadi Backend API', health: '/api/health' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'RailGaadi Backend API', timestamp: new Date().toISOString() });
});

// Register API v1 routes
app.use('/api/v1/trains', trainsRouter);
app.use('/api/v1/weather', weatherRouter);
app.use('/api/v1/routes', elevationRouter);
app.use('/api/v1/geo', geoRouter);
app.use('/api/v1/shares', sharesRouter);
app.use('/api/v1/favourites', favouritesRouter);

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled API Error:', err);
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: err.message || 'An unexpected error occurred.'
    }
  });
});

app.listen(PORT, () => {
  console.log(`🚆 RailGaadi Backend API running on http://localhost:${PORT}`);
});
