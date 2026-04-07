/**
 * Test app factory — builds the Express app with all routes mounted
 * but WITHOUT side effects (no DB connect, no MinIO, no Permify).
 *
 * The MongoDB connection is handled by tests/setup.js via mongodb-memory-server.
 */
import express from 'express';
import cookieParser from 'cookie-parser';

// Import all route modules
import authRoutes from '../../src/routes/auth.js';
import userRoutes from '../../src/routes/users.js';
import studentRoutes from '../../src/routes/students.js';
import promotionRoutes from '../../src/routes/promotions.js';
import moduleRoutes from '../../src/routes/modules.js';
import cursusRoutes from '../../src/routes/cursus.js';
import candidateRoutes from '../../src/routes/candidates.js';
import attendanceRoutes from '../../src/routes/attendance.js';
import gradeRoutes from '../../src/routes/grades.js';
import paymentRoutes from '../../src/routes/payments.js';
import installmentRoutes from '../../src/routes/installments.js';
import eventRoutes from '../../src/routes/events.js';
import contactRoutes from '../../src/routes/contacts.js';
import formRoutes from '../../src/routes/forms.js';
import formResponseRoutes from '../../src/routes/form-responses.js';
import documentRoutes from '../../src/routes/documents.js';
import folderRoutes from '../../src/routes/folders.js';
import pedagogicalRecordRoutes from '../../src/routes/pedagogical-records.js';
import academicRecordRoutes from '../../src/routes/academic-records.js';
import gradingTemplateRoutes from '../../src/routes/grading-templates.js';
import messageTemplateRoutes from '../../src/routes/message-templates.js';
import settingsRoutes from '../../src/routes/settings.js';
import interviewSlotRoutes from '../../src/routes/interviewSlots.js';
import interviewSessionRoutes from '../../src/routes/interviewSessions.js';
import classCouncilRoutes from '../../src/routes/class-councils.js';
import disciplinaryCouncilRoutes from '../../src/routes/disciplinary-councils.js';
import roomRoutes from '../../src/routes/rooms.js';
import buildingRoutes from '../../src/routes/buildings.js';
import inventoryRoutes from '../../src/routes/inventory.js';
import planningRoutes from '../../src/routes/planning.js';
import planningTemplateRoutes from '../../src/routes/planningTemplates.js';
import contractRoutes from '../../src/routes/contracts.js';
import enrollmentRoutes from '../../src/routes/enrollments.js';
import parentRoutes from '../../src/routes/parents.js';
import alumniRoutes from '../../src/routes/alumni.js';
import jobOfferRoutes from '../../src/routes/job-offers.js';
import badgeRoutes from '../../src/routes/badges.js';
import achievementRoutes from '../../src/routes/achievements.js';
import careerDataRoutes from '../../src/routes/career-data.js';
import pedagogicalTeamRoutes from '../../src/routes/pedagogical-team.js';
import teacherRoutes from '../../src/routes/teachers.js';
import roleRoutes from '../../src/routes/roles.js';
import teamRoutes from '../../src/routes/teams.js';
import chatRoutes from '../../src/routes/chat.js';
import parentPortalRoutes from '../../src/routes/parent-portal.js';
import retroPlanningRoutes from '../../src/routes/retroPlanning.js';
import campaignRoutes from '../../src/routes/campaigns.js';
import socialContentRoutes from '../../src/routes/social-content.js';
import quizRoutes from '../../src/routes/quizzes.js';
import monitoringRoutes from '../../src/routes/monitoring.js';
import trackingRoutes from '../../src/routes/tracking.js';
import internshipRoutes from '../../src/routes/internships.js';
import dropoutRoutes from '../../src/routes/dropout.js';
import automationRoutes from '../../src/routes/automations.js';
import utmLinkRoutes from '../../src/routes/utm-links.js';
import meetingSlotRoutes from '../../src/routes/meetingSlots.js';
import partnerRoutes from '../../src/routes/partners.js';
import partnerPortalRoutes from '../../src/routes/partnerPortal.js';
import alumniPortalRoutes from '../../src/routes/alumniPortal.js';
import baremeRoutes from '../../src/routes/baremes.js';
import baremeResultRoutes from '../../src/routes/bareme-results.js';
import tesseractModuleRoutes from '../../src/routes/tesseract-modules.js';
import tesseractRoutes from '../../src/routes/tesseract.js';

export function createApp() {
  const app = express();

  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Health check
  app.get('/health', (req, res) => {
    res.json({ status: 'OK' });
  });

  // Mount all API routes (same as index.js)
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/students', studentRoutes);
  app.use('/api/promotions', promotionRoutes);
  app.use('/api/modules', moduleRoutes);
  app.use('/api/cursus', cursusRoutes);
  app.use('/api/candidates', candidateRoutes);
  app.use('/api/attendance', attendanceRoutes);
  app.use('/api/grades', gradeRoutes);
  app.use('/api/baremes', baremeRoutes);
  app.use('/api/bareme-results', baremeResultRoutes);
  app.use('/api/tesseract-modules', tesseractModuleRoutes);
  app.use('/api/tesseract', tesseractRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/installments', installmentRoutes);
  app.use('/api/events', eventRoutes);
  app.use('/api/contacts', contactRoutes);
  app.use('/api/forms', formRoutes);
  app.use('/api/form-responses', formResponseRoutes);
  app.use('/api/documents', documentRoutes);
  app.use('/api/folders', folderRoutes);
  app.use('/api/pedagogical-records', pedagogicalRecordRoutes);
  app.use('/api/academic-records', academicRecordRoutes);
  app.use('/api/grading-templates', gradingTemplateRoutes);
  app.use('/api/message-templates', messageTemplateRoutes);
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
  app.use('/api/social-content', socialContentRoutes);
  app.use('/api/tracking', trackingRoutes);
  app.use('/api/internships', internshipRoutes);
  app.use('/api/dropout-alerts', dropoutRoutes);
  app.use('/api/automations', automationRoutes);
  app.use('/api/utm-links', utmLinkRoutes);
  app.use('/api/meeting-slots', meetingSlotRoutes);
  app.use('/api/partners', partnerRoutes);
  app.use('/api/partner-portal', partnerPortalRoutes);
  app.use('/api/alumni-portal', alumniPortalRoutes);
  // quizzes mounted at /api (broad prefix, same as production)
  app.use('/api', quizRoutes);

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
  });

  // Error handler
  app.use((err, req, res, _next) => {
    res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
  });

  return app;
}
