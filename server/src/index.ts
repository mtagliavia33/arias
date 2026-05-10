import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import cron from 'node-cron';
import { getDb } from './db/schema';
import { seedIfEmpty } from './db/seed';
import { api } from './routes/api';
import { captureAllKeywords } from './services/serpService';
import { detectAlerts } from './services/alertService';

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

getDb();
seedIfEmpty();

app.use('/api', api);

// Serve built web in production
const webDist = path.join(__dirname, 'web');
if (fs.existsSync(webDist)) {
  app.use(express.static(webDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(webDist, 'index.html'));
  });
}

const port = Number(process.env.PORT || 4001);
app.listen(port, () => {
  console.log(`[arias-reputation] server on :${port}`);
});

// Daily SERP capture at 06:30 UTC
if (process.env.NODE_ENV === 'production' || process.env.ENABLE_CRON === '1') {
  cron.schedule('30 6 * * *', async () => {
    try {
      console.log('[cron] capturing SERPs');
      await captureAllKeywords();
      detectAlerts();
    } catch (e) {
      console.error('[cron] capture failed', e);
    }
  });
}
