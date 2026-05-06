import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import config from './config';
import authRoutes from './routes/auth';
import vehicleRoutes from './routes/vehicles';
import scanRoutes from './routes/scan';
import dashboardRoutes from './routes/dashboard';
import contactsRoutes from './routes/contacts';
import settingsRoutes from './routes/settings';
import uploadRoutes from './routes/upload';
import { startEscalationEngine } from './services/escalationService';

dotenv.config();

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
}));
app.use(express.json({ limit: '10mb' })); // For base64 image uploads
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/scan', scanRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/contacts', contactsRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/upload', uploadRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(config.port, () => {
  console.log(`🚀 PingSafe API running on port ${config.port}`);
  console.log(`📡 Environment: ${config.nodeEnv}`);

  // Start background escalation engine
  startEscalationEngine();
});

export default app;
