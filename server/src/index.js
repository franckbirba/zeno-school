import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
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
import chatRoutes from './routes/chat.js';
import parentPortalRoutes from './routes/parent-portal.js';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 3001;

// Connect to MongoDB
connectDB();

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

// Middleware
app.use(helmet());
app.use(compression());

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

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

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
app.use('/api/pedagogical-records', pedagogicalRecordRoutes);
app.use('/api/academic-records', academicRecordRoutes);
app.use('/api/message-templates', messageTemplateRoutes);
app.use('/api/grading-templates', gradingTemplateRoutes);
app.use('/api', quizRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/interview-slots', interviewSlotRoutes);
app.use('/api/interview-sessions', interviewSessionRoutes);
app.use('/api/class-councils', classCouncilRoutes);
app.use('/api/disciplinary-councils', disciplinaryCouncilRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/buildings', buildingRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/planning', planningRoutes);
app.use('/api/contracts', contractRoutes);
app.use('/api/webhooks/docuseal', docusealWebhookRoutes);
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
app.use('/api/chat', chatRoutes);
app.use('/api/parent-portal', parentPortalRoutes);

// Socket.io setup
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
});

// Make io available to routes
app.set('io', io);

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log(`🔌 [Socket.io] Client connected: ${socket.id}`);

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
});

export default app;
