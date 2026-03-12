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
import sarbacaneWebhookRoutes from './routes/sarbacane-webhooks.js';
import resendWebhookRoutes from './routes/resend-webhooks.js';
import { startFlushTimer as startTrackingFlush } from './services/trackingService.js';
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

app.use(helmet());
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

app.use(cors({
  origin: function (origin, callback) {
    console.log(`🌐 [CORS] Incoming request from origin: "${origin}"`);

    // Allow requests with no origin (like mobile apps or curl)
    if (!origin) {
      console.log('✅ [CORS] Allowed (no origin header)');
      return callback(null, true);
    }

    if (allowedOrigins.indexOf(origin) !== -1) {
      console.log(`✅ [CORS] Allowed: ${origin}`);
      callback(null, true);
    } else {
      console.error(`❌ [CORS] BLOCKED: "${origin}" not in allowed list:`, allowedOrigins);
      callback(new Error(`Not allowed by CORS. Origin: ${origin}, Allowed: ${allowedOrigins.join(', ')}`));
    }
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

// Global rate limit — 200 req/15 min per real client IP (trust proxy is set above)
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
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
app.use('/api/settings', settingsRoutes);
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
// NOTE: quizRoutes is mounted last at /api (broad prefix) to avoid shadowing all other /api/* routes
app.use('/api', quizRoutes);

// Socket.io setup
const io = new SocketIOServer(httpServer, {
  path: '/api/socket.io',
  cors: {
    origin: allowedOrigins,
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
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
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
});

export default app;
