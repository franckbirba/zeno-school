import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import rateLimit from 'express-rate-limit';
import connectDB from './config/database.js';
import { initializeMinio } from './config/minio.js';
import { initializePermify, checkPermifyHealth } from './services/permifyClient.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import studentRoutes from './routes/students.js';
import promotionRoutes from './routes/promotions.js';
import moduleRoutes from './routes/modules.js';
import cursusRoutes from './routes/cursus.js';
import candidateRoutes from './routes/candidates.js';
import attendanceRoutes from './routes/attendance.js';
import gradeRoutes from './routes/grades.js';
import paymentRoutes from './routes/payments.js';
import installmentRoutes from './routes/installments.js';
import eventRoutes from './routes/events.js';
import contactRoutes from './routes/contacts.js';
import docusealRoutes from './routes/docuseal.js';
import resendRoutes from './routes/resend.js';
import formRoutes from './routes/forms.js';
import formResponseRoutes from './routes/form-responses.js';
import integrationRoutes from './routes/integrations.js';
import mailchimpRoutes from './routes/mailchimp.js';
import documentRoutes from './routes/documents.js';
import folderRoutes from './routes/folders.js';
import pedagogicalRecordRoutes from './routes/pedagogical-records.js';
import academicRecordRoutes from './routes/academic-records.js';
import gradingTemplateRoutes from './routes/grading-templates.js';
import messageTemplateRoutes from './routes/message-templates.js';
import quizRoutes from './routes/quizzes.js';
import settingsRoutes from './routes/settings.js';
import interviewSlotRoutes from './routes/interviewSlots.js';
import interviewSessionRoutes from './routes/interviewSessions.js';
import classCouncilRoutes from './routes/class-councils.js';
import disciplinaryCouncilRoutes from './routes/disciplinary-councils.js';
import roomRoutes from './routes/rooms.js';
import buildingRoutes from './routes/buildings.js';
import inventoryRoutes from './routes/inventory.js';
import planningRoutes from './routes/planning.js';
import planningTemplateRoutes from './routes/planningTemplates.js';
import contractRoutes from './routes/contracts.js';
import docusealWebhookRoutes from './routes/docuseal-webhooks.js';
import permissionRoutes from './routes/permissions.js';
import permifyRoutes from './routes/permify.js';
import enrollmentRoutes from './routes/enrollments.js';
import parentRoutes from './routes/parents.js';
import alumniRoutes from './routes/alumni.js';
import jobOfferRoutes from './routes/job-offers.js';
import badgeRoutes from './routes/badges.js';
import achievementRoutes from './routes/achievements.js';
import careerDataRoutes from './routes/career-data.js';
import pedagogicalTeamRoutes from './routes/pedagogical-team.js';
import teacherRoutes from './routes/teachers.js';
import roleRoutes from './routes/roles.js';
import teamRoutes from './routes/teams.js';
import chatRoutes from './routes/chat.js';
import parentPortalRoutes from './routes/parent-portal.js';
import retroPlanningRoutes from './routes/retroPlanning.js';
import monitoringRoutes from './routes/monitoring.js';
import campaignRoutes from './routes/campaigns.js';
import trackingRoutes from './routes/tracking.js';
import whatsappRoutes from './routes/whatsapp.js';
import whatsappWebhookRoutes from './routes/whatsapp-webhooks.js';
import sarbacaneRoutes from './routes/sarbacane.js';
import metricoolRoutes from './routes/metricool.js';
import analyticsRoutes from './routes/analytics.js';
import socialContentRoutes from './routes/social-content.js';
import tigRoutes from './routes/tigs.js';
import sarbacaneWebhookRoutes from './routes/sarbacane-webhooks.js';
import resendWebhookRoutes from './routes/resend-webhooks.js';
import automationRoutes from './routes/automations.js';
import personaRoutes from './routes/personas.js';
import taskRoutes from './routes/tasks.js';
import internshipRoutes from './routes/internships.js';
import dropoutRoutes from './routes/dropout.js';
import utmLinkRoutes from './routes/utm-links.js';
import meetingSlotRoutes from './routes/meetingSlots.js';
import partnerRoutes from './routes/partners.js';
import partnerAuthRoutes from './routes/partnerAuth.js';
import partnerPortalRoutes from './routes/partnerPortal.js';
import alumniPortalRoutes from './routes/alumniPortal.js';
import binomeRoutes from './routes/binomes.js';
import baremeRoutes from './routes/baremes.js';
import baremeResultRoutes from './routes/bareme-results.js';
import tesseractModuleRoutes from './routes/tesseract-modules.js';
import tesseractRoutes from './routes/tesseract.js';
import { startScheduler, getAllQueues, shutdownQueues } from './services/automationQueue.js';
import { startMeetingRemindersCron } from './jobs/meetingReminders.js';
import { scheduleOverdueCheck } from './jobs/taskOverdueCheck.js';
import { startFlushTimer as startTrackingFlush } from './services/trackingService.js';
import { readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import Team from './models/Team.js';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import jwt from 'jsonwebtoken';

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 3001;

// Connect to MongoDB and seed default data
connectDB().then(async () => {
  await Team.seedDefaults();
});

// Initialize MinIO
initializeMinio();

// Initialize Permify (authorization service)
initializePermify().then(({ healthy, message }) => {
  if (healthy) {
    console.log('🔐 [Permify] Authorization service ready');
  } else {
    console.warn(`⚠️  [Permify] ${message} - using fallback authorization`);
  }
}).catch(err => {
  console.error('❌ [Permify] Failed to initialize:', err.message);
});

// ── Security middleware ────────────────────────────────────────────────────────
// Trust the first proxy (Traefik) so Express reads real client IPs from X-Forwarded-For
app.set('trust proxy', 1);

app.use(helmet({
  hsts: process.env.NODE_ENV === 'production',
  contentSecurityPolicy: process.env.NODE_ENV === 'production' ? {
    directives: {
      ...helmet.contentSecurityPolicy.getDefaultDirectives(),
      'script-src': ["'self'", "'unsafe-inline'", "https://unpkg.com", "https://cdn.jsdelivr.net"],
      'style-src': ["'self'", "'unsafe-inline'", "https://unpkg.com", "https://cdn.jsdelivr.net", "https://fonts.googleapis.com"],
      'font-src': ["'self'", "https://fonts.gstatic.com", "https://cdn.jsdelivr.net"],
      'worker-src': ["'self'", "blob:"],
    }
  } : false,
}));
app.use(compression());
app.use(cookieParser());

// CORS must come BEFORE rate-limiting so that 429 responses still include CORS headers
// (without this, the browser sees a 429 with no Access-Control-Allow-Origin → network_error)
// CORS Configuration - Support multiple origins
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map(origin => origin.trim())
  : ['http://localhost:5173'];

console.log('🔒 [CORS] Configuration loaded:');
console.log('   - CORS_ORIGIN env:', process.env.CORS_ORIGIN);
console.log('   - Allowed origins:', allowedOrigins);

// Portal subdomain patterns — auto-allow *.localhost, *.epitools.bj, *.epitech.africa
const PORTAL_CORS_PATTERNS = [
  /^https?:\/\/[a-z]+\.localhost(:\d+)?$/,       // *.localhost (dev)
  /^https?:\/\/[a-z]+\.epitools\.bj$/,            // *.epitools.bj (preprod)
  /^https?:\/\/[a-z]+\.epitech\.africa$/,          // *.epitech.africa (prod)
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl)
    if (!origin) {
      return callback(null, true);
    }

    // Check explicit allowlist
    if (allowedOrigins.indexOf(origin) !== -1) {
      return callback(null, true);
    }

    // Check portal subdomain patterns
    if (PORTAL_CORS_PATTERNS.some(pattern => pattern.test(origin))) {
      return callback(null, true);
    }

    console.error(`❌ [CORS] BLOCKED: "${origin}" not in allowed list`);
    callback(new Error(`Not allowed by CORS. Origin: ${origin}`));
  },
  credentials: true,
}));

// Strip MongoDB operators ($where, $ne, etc.) from all request bodies/params
app.use(mongoSanitize());

// Generous rate limit for Socket.io polling (authenticated, high-frequency by design)
app.use('/api/socket.io', rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 300, // ~5 req/sec per IP — enough for polling, blocks floods
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de requêtes sur le socket.' },
}));

// Global rate limit — 500 req/15 min per real client IP (trust proxy is set above)
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de requêtes, veuillez réessayer dans 15 minutes.' },
}));

// Higher limit for routes that send large JSON payloads (e.g. PDF template content)
app.use('/api/docuseal', express.json({ limit: '10mb' }));

// Small limit globally; file-upload routes override with their own multer limits
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'Epitech School API',
  });
});

// Scalar API Documentation
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Serve static files (avatars, uploads) — mounted under /api so Traefik proxies them
app.use('/api/static', express.static(join(__dirname, '..', 'public')));

const openapiPath = join(__dirname, 'openapi.json');

// Auto-generate openapi.json if missing (dev mode or first run)
if (!existsSync(openapiPath)) {
  console.log('📝 [Scalar] openapi.json not found — generating...');
  try {
    const { execSync } = await import('child_process');
    execSync('node src/openapi.js', { cwd: join(__dirname, '..'), stdio: 'inherit' });
    console.log('✅ [Scalar] openapi.json generated');
  } catch (e) {
    console.warn('⚠️  [Scalar] Failed to auto-generate openapi.json:', e.message);
  }
}

if (existsSync(openapiPath)) {
  const openapiSpec = JSON.parse(readFileSync(openapiPath, 'utf-8'));
  app.get('/api/docs/openapi.json', (req, res) => res.json(openapiSpec));

  // Scalar API reference — modern, beautiful API docs
  try {
    const { apiReference } = await import('@scalar/express-api-reference');
    // Middleware to inject Zeno branding bar above Scalar (dev only)
    const isDev = process.env.NODE_ENV !== 'production';
    const injectBranding = (req, res, next) => {
      if (!isDev) return next();
      const origSend = res.send.bind(res);
      res.send = (body) => {
        if (typeof body === 'string' && body.includes('<body>')) {
          const bar = '<div style="display:flex;align-items:center;gap:12px;padding:10px 20px;background:#FFFFFF;border-bottom:1px solid #E8EDEB;position:sticky;top:0;z-index:9999;font-family:Inter,-apple-system,sans-serif"><a href="/" style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;color:#5a9e8f;text-decoration:none">&#8592; Zeno</a><span style="color:#E8EDEB">|</span><span style="color:#5a6478;font-size:12px">API Documentation</span><a href="/app/" style="margin-left:auto;font-size:11px;color:#5a6478;text-decoration:none;padding:4px 10px;border:1px solid #E8EDEB;border-radius:6px">Ouvrir l\'app</a></div>';
          body = body.replace('<body>', '<body>' + bar);
        }
        return origSend(body);
      };
      next();
    };
    app.use('/api/docs', injectBranding, apiReference({
      spec: { url: '/api/docs/openapi.json' },
      theme: 'default',
      darkMode: false,
      layout: 'modern',
      hideModels: false,
      metaData: {
        title: 'Zeno API — Documentation',
        description: 'API REST pour la plateforme de gestion scolaire Zeno',
      },
      customCss: `
        /* Zeno sage/teal light theme */
        .scalar-app {
          --scalar-background-1: #FFFFFF;
          --scalar-background-2: #FAFBFA;
          --scalar-background-3: #F3F6F5;
          --scalar-background-accent: rgba(173,216,206,0.1);
          --scalar-color-1: #1a1a2e;
          --scalar-color-2: #5a6478;
          --scalar-color-3: #8892a8;
          --scalar-color-accent: #5a9e8f;
          --scalar-color-green: #10b981;
          --scalar-color-red: #ef4444;
          --scalar-color-yellow: #f59e0b;
          --scalar-color-blue: #3b82f6;
          --scalar-color-orange: #f97316;
          --scalar-border-color: #E8EDEB;
          --scalar-radius: 10px;
          --scalar-radius-lg: 16px;
          --scalar-scrollbar-color: rgba(173,216,206,0.3);
          --scalar-scrollbar-color-active: rgba(90,158,143,0.5);
          --scalar-button-1: #5a9e8f;
          --scalar-button-1-hover: #4a8e7f;
          --scalar-button-1-color: #ffffff;
        }
        /* Scrollbar styling */
        .scalar-app ::-webkit-scrollbar { width: 6px; height: 6px; }
        .scalar-app ::-webkit-scrollbar-track { background: transparent; }
        .scalar-app ::-webkit-scrollbar-thumb { background: rgba(173,216,206,0.3); border-radius: 3px; }
        .scalar-app ::-webkit-scrollbar-thumb:hover { background: rgba(90,158,143,0.5); }
        /* Code blocks */
        .scalar-app pre { border-radius: 10px !important; }
      `,
      // Inject back link via inline script
      pageTitle: 'Zeno API',
    }));
    console.log('📚 [Scalar] API docs available at /api/docs');
  } catch (err) {
    // Fallback to raw JSON if Scalar fails to load
    app.get('/api/docs', (req, res) => res.redirect('/api/docs/openapi.json'));
    console.warn('⚠️  [Scalar] Failed to load, falling back to raw JSON:', err.message);
  }
} else {
  console.warn('⚠️  [Scalar] No openapi.json found. Run: npm run openapi:generate');
}

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/promotions', promotionRoutes);
app.use('/api/modules', moduleRoutes);
app.use('/api/cursus', cursusRoutes);
app.use('/api/candidates', candidateRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/grades', gradeRoutes);
app.use('/api/baremes', baremeRoutes);
app.use('/api/bareme-results', baremeResultRoutes);
app.use('/api/tesseract-modules', tesseractModuleRoutes);
app.use('/api/tesseract', tesseractRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/installments', installmentRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/docuseal', docusealRoutes);
app.use('/api/resend', resendRoutes);
app.use('/api/forms', formRoutes);
app.use('/api/form-responses', formResponseRoutes);
app.use('/api/integrations', integrationRoutes);
app.use('/api/mailchimp', mailchimpRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/folders', folderRoutes);
app.use('/api/pedagogical-records', pedagogicalRecordRoutes);
app.use('/api/academic-records', academicRecordRoutes);
app.use('/api/message-templates', messageTemplateRoutes);
app.use('/api/grading-templates', gradingTemplateRoutes);
app.use('/api/settings', express.json({ limit: '50mb' }), settingsRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api/interview-slots', interviewSlotRoutes);
app.use('/api/interview-sessions', interviewSessionRoutes);
app.use('/api/class-councils', classCouncilRoutes);
app.use('/api/disciplinary-councils', disciplinaryCouncilRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/buildings', buildingRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/planning', planningRoutes);
app.use('/api/planning-templates', planningTemplateRoutes);
app.use('/api/contracts', contractRoutes);
app.use('/api/webhooks/docuseal', docusealWebhookRoutes);
app.use('/api/webhooks/whatsapp', whatsappWebhookRoutes);
app.use('/api/webhooks/resend', resendWebhookRoutes);
app.use('/api/webhooks/sarbacane', sarbacaneWebhookRoutes);
app.use('/api/permissions', permissionRoutes);
app.use('/api/permify', permifyRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/parents', parentRoutes);
app.use('/api/alumni', alumniRoutes);
app.use('/api/job-offers', jobOfferRoutes);
app.use('/api/badges', badgeRoutes);
app.use('/api/achievements', achievementRoutes);
app.use('/api/reference-data', careerDataRoutes);
app.use('/api/pedagogical-team', pedagogicalTeamRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/parent-portal', parentPortalRoutes);
app.use('/api/retro-planning', retroPlanningRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/tracking', trackingRoutes);
app.use('/api/whatsapp', whatsappRoutes);
app.use('/api/sarbacane', sarbacaneRoutes);
app.use('/api/metricool', metricoolRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/social-content', socialContentRoutes);
app.use('/api/tigs', tigRoutes);
app.use('/api/automations', automationRoutes);
app.use('/api/personas', personaRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/internships', internshipRoutes);
app.use('/api/dropout-alerts', dropoutRoutes);
app.use('/api/utm-links', utmLinkRoutes);
app.use('/api/meeting-slots', meetingSlotRoutes);
app.use('/api/partners', partnerRoutes);
app.use('/api/auth/partner', partnerAuthRoutes);
app.use('/api/partner-portal', partnerPortalRoutes);
app.use('/api/alumni-portal', alumniPortalRoutes);
app.use('/api/binomes', binomeRoutes);

// Bull Board — queue monitoring dashboard (admin-only, same protection as Dozzle)
app.use('/services/queues', async (req, res, next) => {
  // Auth check: require admin/director role (mirrors /api/auth/verify-admin)
  try {
    const { authenticateToken } = await import('./middleware/auth.js');
    authenticateToken(req, res, (authErr) => {
      if (authErr) return res.status(401).json({ error: 'Authentification requise' });
      if (req.user?.role !== 'admin' && req.user?.role !== 'director') {
        return res.status(403).json({ error: 'Acces reserve aux administrateurs' });
      }
      next();
    });
  } catch {
    res.status(401).json({ error: 'Authentification requise' });
  }
}, async (req, res, next) => {
  try {
    const queues = getAllQueues();
    if (queues.length === 0) return res.status(503).json({ message: 'Queues not available (Redis not connected)' });

    const { createBullBoard } = await import('@bull-board/api');
    const { BullMQAdapter } = await import('@bull-board/api/bullMQAdapter');
    const { ExpressAdapter } = await import('@bull-board/express');

    const serverAdapter = new ExpressAdapter();
    serverAdapter.setBasePath('/services/queues');
    createBullBoard({ queues: queues.map(q => new BullMQAdapter(q)), serverAdapter });

    const router = serverAdapter.getRouter();
    router(req, res, next);
  } catch (err) {
    res.status(503).json({ message: 'Queue dashboard unavailable', error: err.message });
  }
});

// NOTE: quizRoutes is mounted last at /api (broad prefix) to avoid shadowing all other /api/* routes
app.use('/api', quizRoutes);

// Socket.io setup
const io = new SocketIOServer(httpServer, {
  path: '/api/socket.io',
  cors: {
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) !== -1) return callback(null, true);
      if (PORTAL_CORS_PATTERNS.some(p => p.test(origin))) return callback(null, true);
      callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  },
});

// Make io available to routes
app.set('io', io);

// Socket.io — require valid JWT on every connection
io.use((socket, next) => {
  const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
  if (!token) {
    return next(new Error('Authentication required'));
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = decoded;
    next();
  } catch {
    next(new Error('Invalid or expired token'));
  }
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log(`🔌 [Socket.io] Client connected: ${socket.id} (user: ${socket.user?.email})`);

  // Join thread rooms
  socket.on('join:thread', (threadId) => {
    socket.join(`thread:${threadId}`);
    console.log(`👥 [Socket.io] ${socket.id} joined thread: ${threadId}`);
  });

  // Leave thread rooms
  socket.on('leave:thread', (threadId) => {
    socket.leave(`thread:${threadId}`);
    console.log(`👋 [Socket.io] ${socket.id} left thread: ${threadId}`);
  });

  // Typing indicator
  socket.on('typing:start', ({ threadId, userId, userName }) => {
    socket.to(`thread:${threadId}`).emit('typing:user', { userId, userName, typing: true });
  });

  socket.on('typing:stop', ({ threadId, userId }) => {
    socket.to(`thread:${threadId}`).emit('typing:user', { userId, typing: false });
  });

  socket.on('disconnect', () => {
    console.log(`🔌 [Socket.io] Client disconnected: ${socket.id}`);
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  const status = err.status || 500;
  const isDev = process.env.NODE_ENV !== 'production';
  res.status(status).json({
    error: isDev ? (err.message || 'Internal server error') : 'Une erreur interne est survenue',
    ...(isDev && { stack: err.stack }),
  });
});

// Start server
httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 Epitech School API running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
  console.log(`💬 Socket.io ready for real-time chat`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}\n`);

  // Start tracking event flush timer
  startTrackingFlush();

  // Start BullMQ automation scheduler (date_reached & time_elapsed triggers)
  startScheduler().catch(err => console.error('[Queue] Scheduler start error:', err.message));

  // Start meeting reminders cron job (always — stops when process stops)
  startMeetingRemindersCron();

  // Start overdue task automation check (daily at 8:00 AM)
  scheduleOverdueCheck();
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received — shutting down...');
  await shutdownQueues();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received — shutting down...');
  await shutdownQueues();
  process.exit(0);
});

export default app;
