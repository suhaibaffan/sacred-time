import express, { Express } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeDatabase } from './database/schema';
import { MoonSightingService } from './services/moonSightingService';
import { createMoonSightingRoutes } from './routes/moonSightingRoutes';

dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = process.env.DB_PATH;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
const db = initializeDatabase(DB_PATH);
const moonSightingService = new MoonSightingService(db);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'SacredTime Backend API'
  });
});

// API routes
app.use('/api/moon-sighting', createMoonSightingRoutes(moonSightingService));

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: err.message
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 SacredTime Backend API running on port ${PORT}`);
  console.log(`📊 Database initialized at: ${DB_PATH || 'sacredtime.db'}`);
  console.log(`🌙 Moon sighting reports require 2 witnesses from the same location`);
});

export default app;

