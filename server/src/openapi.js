import swaggerAutogen from 'swagger-autogen';
import { readFileSync, writeFileSync } from 'fs';

// ── Route file → tag mapping ────────────────────────────────────────────────────
// Each route file is mapped to its tag name and mount path (as in index.js)
const ROUTE_CONFIG = [
  { file: './src/routes/auth.js', tag: 'Auth', mount: '/auth' },
  { file: './src/routes/users.js', tag: 'Users', mount: '/users' },
  { file: './src/routes/students.js', tag: 'Students', mount: '/students' },
  { file: './src/routes/promotions.js', tag: 'Promotions', mount: '/promotions' },
  { file: './src/routes/modules.js', tag: 'Modules', mount: '/modules' },
  { file: './src/routes/cursus.js', tag: 'Cursus', mount: '/cursus' },
  { file: './src/routes/candidates.js', tag: 'Candidates', mount: '/candidates' },
  { file: './src/routes/attendance.js', tag: 'Attendance', mount: '/attendance' },
  { file: './src/routes/grades.js', tag: 'Grades', mount: '/grades' },
  { file: './src/routes/payments.js', tag: 'Payments', mount: '/payments' },
  { file: './src/routes/installments.js', tag: 'Installments', mount: '/installments' },
  { file: './src/routes/events.js', tag: 'Events', mount: '/events' },
  { file: './src/routes/contacts.js', tag: 'Contacts', mount: '/contacts' },
  { file: './src/routes/docuseal.js', tag: 'DocuSeal', mount: '/docuseal' },
  { file: './src/routes/resend.js', tag: 'Email', mount: '/resend' },
  { file: './src/routes/forms.js', tag: 'Forms', mount: '/forms' },
  { file: './src/routes/form-responses.js', tag: 'Forms', mount: '/form-responses' },
  { file: './src/routes/integrations.js', tag: 'Settings', mount: '/integrations' },
  { file: './src/routes/mailchimp.js', tag: 'Email', mount: '/mailchimp' },
  { file: './src/routes/documents.js', tag: 'Documents', mount: '/documents' },
  { file: './src/routes/folders.js', tag: 'Folders', mount: '/folders' },
  { file: './src/routes/pedagogical-records.js', tag: 'Students', mount: '/pedagogical-records' },
  { file: './src/routes/academic-records.js', tag: 'Students', mount: '/academic-records' },
  { file: './src/routes/grading-templates.js', tag: 'Grades', mount: '/grading-templates' },
  { file: './src/routes/message-templates.js', tag: 'Email', mount: '/message-templates' },
  { file: './src/routes/quizzes.js', tag: 'Quizzes', mount: '/quizzes' },
  { file: './src/routes/settings.js', tag: 'Settings', mount: '/settings' },
  { file: './src/routes/interviewSlots.js', tag: 'Candidates', mount: '/interview-slots' },
  { file: './src/routes/interviewSessions.js', tag: 'Candidates', mount: '/interview-sessions' },
  { file: './src/routes/class-councils.js', tag: 'Students', mount: '/class-councils' },
  { file: './src/routes/disciplinary-councils.js', tag: 'Students', mount: '/disciplinary-councils' },
  { file: './src/routes/rooms.js', tag: 'Rooms', mount: '/rooms' },
  { file: './src/routes/buildings.js', tag: 'Buildings', mount: '/buildings' },
  { file: './src/routes/inventory.js', tag: 'Inventory', mount: '/inventory' },
  { file: './src/routes/planning.js', tag: 'Planning', mount: '/planning' },
  { file: './src/routes/planningTemplates.js', tag: 'Planning', mount: '/planning-templates' },
  { file: './src/routes/contracts.js', tag: 'Contracts', mount: '/contracts' },
  { file: './src/routes/docuseal-webhooks.js', tag: 'Webhooks', mount: '/webhooks/docuseal' },
  { file: './src/routes/permissions.js', tag: 'Permissions', mount: '/permissions' },
  { file: './src/routes/permify.js', tag: 'Permissions', mount: '/permify' },
  { file: './src/routes/enrollments.js', tag: 'Students', mount: '/enrollments' },
  { file: './src/routes/parents.js', tag: 'Parents', mount: '/parents' },
  { file: './src/routes/alumni.js', tag: 'Alumni', mount: '/alumni' },
  { file: './src/routes/job-offers.js', tag: 'Career', mount: '/job-offers' },
  { file: './src/routes/badges.js', tag: 'Career', mount: '/badges' },
  { file: './src/routes/achievements.js', tag: 'Career', mount: '/achievements' },
  { file: './src/routes/career-data.js', tag: 'Career', mount: '/reference-data' },
  { file: './src/routes/pedagogical-team.js', tag: 'Users', mount: '/pedagogical-team' },
  { file: './src/routes/teachers.js', tag: 'Users', mount: '/teachers' },
  { file: './src/routes/roles.js', tag: 'Permissions', mount: '/roles' },
  { file: './src/routes/teams.js', tag: 'Users', mount: '/teams' },
  { file: './src/routes/chat.js', tag: 'Chat', mount: '/chat' },
  { file: './src/routes/parent-portal.js', tag: 'Parents', mount: '/parent-portal' },
  { file: './src/routes/retroPlanning.js', tag: 'Planning', mount: '/retro-planning' },
  { file: './src/routes/monitoring.js', tag: 'Monitoring', mount: '/monitoring' },
  { file: './src/routes/campaigns.js', tag: 'Campaigns', mount: '/campaigns' },
  { file: './src/routes/tracking.js', tag: 'Analytics', mount: '/tracking' },
  { file: './src/routes/whatsapp.js', tag: 'WhatsApp', mount: '/whatsapp' },
  { file: './src/routes/whatsapp-webhooks.js', tag: 'Webhooks', mount: '/webhooks/whatsapp' },
  { file: './src/routes/sarbacane.js', tag: 'Email', mount: '/sarbacane' },
  { file: './src/routes/metricool.js', tag: 'Analytics', mount: '/metricool' },
  { file: './src/routes/analytics.js', tag: 'Analytics', mount: '/analytics' },
  { file: './src/routes/social-content.js', tag: 'Analytics', mount: '/social-content' },
  { file: './src/routes/sarbacane-webhooks.js', tag: 'Webhooks', mount: '/webhooks/sarbacane' },
  { file: './src/routes/resend-webhooks.js', tag: 'Webhooks', mount: '/webhooks/resend' },
];

const doc = {
  info: {
    title: 'Zeno API',
    version: '2.0.0',
    description: 'API REST pour la plateforme de gestion scolaire Zeno — ERP/CRM open-source pour campus.',
  },
  host: process.env.API_HOST || 'localhost:3001',
  basePath: '/api',
  schemes: ['http', 'https'],
  securityDefinitions: {
    bearerAuth: {
      type: 'apiKey',
      in: 'header',
      name: 'Authorization',
      description: 'JWT Bearer token — format: "Bearer {token}"',
    },
  },
  security: [{ bearerAuth: [] }],
  tags: [
    { name: 'Auth', description: 'Authentication & OAuth (Microsoft, Google)' },
    { name: 'Users', description: 'User management, teams & pedagogical team' },
    { name: 'Students', description: 'Student records, enrollments, councils & academic records' },
    { name: 'Promotions', description: 'Cohort/promotion management' },
    { name: 'Modules', description: 'Academic modules' },
    { name: 'Cursus', description: 'Academic programs' },
    { name: 'Candidates', description: 'Admissions pipeline & interviews' },
    { name: 'Attendance', description: 'Attendance tracking & perdiem' },
    { name: 'Grades', description: 'Grading, evaluations & templates' },
    { name: 'Payments', description: 'Financial management' },
    { name: 'Installments', description: 'Payment installment schedules' },
    { name: 'Events', description: 'Campus events' },
    { name: 'Contacts', description: 'CRM contacts' },
    { name: 'Documents', description: 'Document management' },
    { name: 'Folders', description: 'File/folder explorer' },
    { name: 'DocuSeal', description: 'Electronic signatures' },
    { name: 'Forms', description: 'Dynamic forms & responses' },
    { name: 'Quizzes', description: 'Quiz & assessments' },
    { name: 'Planning', description: 'Academic planning, scheduling & templates' },
    { name: 'Rooms', description: 'Room management' },
    { name: 'Buildings', description: 'Building management' },
    { name: 'Inventory', description: 'Asset & inventory management' },
    { name: 'Contracts', description: 'Contract management' },
    { name: 'Parents', description: 'Parent portal & records' },
    { name: 'Alumni', description: 'Alumni network' },
    { name: 'Career', description: 'Career center, job offers, badges & achievements' },
    { name: 'Chat', description: 'Internal messaging' },
    { name: 'Campaigns', description: 'Marketing campaigns' },
    { name: 'WhatsApp', description: 'WhatsApp Cloud API integration' },
    { name: 'Email', description: 'Email services (Resend, Mailchimp, Sarbacane)' },
    { name: 'Analytics', description: 'GA4, Metricool, tracking & social content' },
    { name: 'Settings', description: 'System configuration & integrations' },
    { name: 'Permissions', description: 'RBAC, roles & Permify authorization' },
    { name: 'Webhooks', description: 'Incoming webhooks' },
    { name: 'Monitoring', description: 'System monitoring' },
  ],
};

const outputFile = './src/openapi.json';
const routes = ROUTE_CONFIG.map((r) => r.file);

// ── Generate then post-process ──────────────────────────────────────────────────
swaggerAutogen({ openapi: '3.0.0' })(outputFile, routes, doc).then(({ success }) => {
  if (!success) {
    console.error('❌ Swagger generation failed');
    process.exit(1);
  }

  const spec = JSON.parse(readFileSync(outputFile, 'utf-8'));

  // swagger-autogen processes route files in order and generates flat paths
  // (e.g. /login, /:id) without the mount prefix. We need to:
  // 1. Figure out which paths came from which route file
  // 2. Prefix them with the mount path
  // 3. Assign the correct tag

  // Strategy: re-scan each route file to find its HTTP method+path patterns,
  // then match them against the generated paths.
  // Simpler approach: generate one file at a time and merge.

  // Actually, swagger-autogen generates paths in the order of the route files.
  // We'll generate per-file specs and merge them.

  console.log(`   Raw generation: ${Object.keys(spec.paths).length} paths`);

  // We need to regenerate per-file to get proper mount paths.
  // Let's do it properly.
  generatePerFile();
});

async function generatePerFile() {
  const mergedPaths = {};
  const tagNames = doc.tags.map((t) => t.name);

  for (const config of ROUTE_CONFIG) {
    const tmpFile = './src/_openapi_tmp.json';
    const tmpDoc = { ...doc, tags: [] }; // minimal doc for each run

    const { success } = await swaggerAutogen({ openapi: '3.0.0' })(tmpFile, [config.file], tmpDoc);
    if (!success) {
      console.warn(`⚠️  Failed to generate for ${config.file}`);
      continue;
    }

    const tmpSpec = JSON.parse(readFileSync(tmpFile, 'utf-8'));
    let count = 0;

    for (const [path, methods] of Object.entries(tmpSpec.paths)) {
      // Prefix with mount path: / → /auth, /login → /auth/login, /:id → /students/:id
      const fullPath = path === '/' ? config.mount : config.mount + path;

      // Assign tag to all methods
      for (const method of Object.values(methods)) {
        method.tags = [config.tag];
      }

      mergedPaths[fullPath] = methods;
      count++;
    }

    console.log(`   ${config.tag.padEnd(14)} ${config.mount.padEnd(28)} ${count} routes`);
  }

  // Build final spec
  const finalSpec = {
    openapi: '3.0.0',
    info: doc.info,
    servers: [
      { url: `http://${doc.host}/api` },
      { url: `https://${doc.host}/api` },
    ],
    tags: doc.tags,
    paths: mergedPaths,
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'Authorization',
          description: 'JWT Bearer token — format: "Bearer {token}"',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  };

  writeFileSync(outputFile, JSON.stringify(finalSpec, null, 2));

  // Cleanup tmp file
  try { (await import('fs')).unlinkSync('./src/_openapi_tmp.json'); } catch {}

  const totalRoutes = Object.keys(mergedPaths).length;
  console.log(`\n✅ Swagger spec generated → ${outputFile}`);
  console.log(`   ${totalRoutes} paths across ${doc.tags.length} tags`);
}
