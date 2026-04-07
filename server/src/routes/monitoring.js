import express from 'express';
import mongoose from 'mongoose';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// All monitoring routes require admin/director role
router.use(authenticateToken);
router.use(requireRole('admin', 'director'));

// Helper: check a service via HTTP with timeout
async function checkHttp(url, timeoutMs = 5000) {
  const start = Date.now();
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    return {
      status: response.ok ? 'healthy' : 'unhealthy',
      responseTime: Date.now() - start,
      statusCode: response.status,
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      responseTime: Date.now() - start,
      error: error.name === 'AbortError' ? 'Timeout' : error.message,
    };
  }
}

// GET /api/monitoring/services - aggregated health of all services
router.get('/services', async (req, res) => {
  try {
    const checks = await Promise.allSettled([
      // MongoDB - use existing mongoose connection
      (async () => {
        const start = Date.now();
        const state = mongoose.connection.readyState;
        // 0=disconnected, 1=connected, 2=connecting, 3=disconnecting
        const stateNames = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
        return {
          name: 'MongoDB',
          icon: 'Database',
          status: state === 1 ? 'healthy' : 'unhealthy',
          responseTime: Date.now() - start,
          details: {
            state: stateNames[state] || 'unknown',
            host: mongoose.connection.host,
            dbName: mongoose.connection.name,
          },
        };
      })(),

      // MinIO - S3 health endpoint
      (async () => {
        const endpoint = process.env.MINIO_ENDPOINT || 'minio';
        const port = process.env.MINIO_PORT || '9000';
        const result = await checkHttp(`http://${endpoint}:${port}/minio/health/live`);
        return {
          name: 'MinIO',
          icon: 'HardDrive',
          ...result,
        };
      })(),

      // Permify - authorization service
      (async () => {
        const endpoint = process.env.PERMIFY_ENDPOINT || 'permify:3476';
        const host = endpoint.includes(':') ? endpoint : `${endpoint}:3476`;
        const result = await checkHttp(`http://${host}/healthz`);
        return {
          name: 'Permify',
          icon: 'Shield',
          ...result,
        };
      })(),

      // Redis - via Docker healthcheck-style TCP check
      (async () => {
        const start = Date.now();
        try {
          const host = process.env.REDIS_HOST || 'redis';
          const port = process.env.REDIS_PORT || 6379;
          // Use a raw TCP connection to check Redis
          const net = await import('net');
          return new Promise((resolve) => {
            const socket = new net.default.Socket();
            socket.setTimeout(3000);
            socket.on('connect', () => {
              socket.write('PING\r\n');
            });
            socket.on('data', (data) => {
              const reply = data.toString().trim();
              socket.destroy();
              resolve({
                name: 'Redis',
                icon: 'Zap',
                status: reply.includes('PONG') ? 'healthy' : 'unhealthy',
                responseTime: Date.now() - start,
                details: { reply },
              });
            });
            socket.on('timeout', () => {
              socket.destroy();
              resolve({
                name: 'Redis',
                icon: 'Zap',
                status: 'unhealthy',
                responseTime: Date.now() - start,
                error: 'Timeout',
              });
            });
            socket.on('error', (err) => {
              resolve({
                name: 'Redis',
                icon: 'Zap',
                status: 'unhealthy',
                responseTime: Date.now() - start,
                error: err.message,
              });
            });
            socket.connect(port, host);
          });
        } catch (error) {
          return {
            name: 'Redis',
            icon: 'Zap',
            status: 'unhealthy',
            responseTime: Date.now() - start,
            error: error.message,
          };
        }
      })(),

      // Backend (self) - process info
      (async () => ({
        name: 'API Backend',
        icon: 'Server',
        status: 'healthy',
        responseTime: 0,
        details: {
          uptime: Math.floor(process.uptime()),
          memoryMB: Math.round(process.memoryUsage().rss / 1024 / 1024),
          nodeVersion: process.version,
          pid: process.pid,
        },
      }))(),
    ]);

    const services = checks.map((result) => {
      if (result.status === 'fulfilled') return result.value;
      return { name: 'Unknown', status: 'unhealthy', error: result.reason?.message };
    });

    res.json({
      services,
      timestamp: new Date().toISOString(),
      overallStatus: services.every(s => s.status === 'healthy') ? 'healthy' : 'degraded',
    });
  } catch (error) {
    console.error('[Monitoring] Error checking services:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
