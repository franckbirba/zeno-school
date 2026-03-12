import mongoose from 'mongoose';

const teamSchema = new mongoose.Schema({
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  label: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    default: '',
  },
  color: {
    type: String,
    default: 'text-gray-600',
  },
  bg: {
    type: String,
    default: 'bg-gray-50',
  },
  // Module names this team grants access to
  modules: [{
    type: String,
  }],
  // Default rights granted to users in this team
  rights: [{
    type: String,
    enum: ['crm', 'projects', 'import_export', 'documents', 'reports'],
  }],
  // Whether this is a built-in team (can't delete)
  isDefault: {
    type: Boolean,
    default: false,
  },
  order: {
    type: Number,
    default: 0,
  },
  // Email provider configuration per team
  emailProvider: {
    type: String,
    enum: ['resend', 'sarbacane'],
    default: 'resend',
  },
  emailConfig: {
    fromEmail: String,
    fromName: String,
    sarbacaneListId: String, // Sarbacane list for this team (optional)
  },
}, {
  timestamps: true,
});

teamSchema.index({ slug: 1 });
teamSchema.index({ order: 1 });

// Module ID migration: old seeds used label strings (system or page-level), new ones use IDs
const MODULE_LABEL_TO_ID = {
  // System-level labels
  'Pédagogie':              'pedagogy',
  'Carrière':               'career',
  'Vie Campus':             'campus',
  'Admissions':             'admissions',
  'Finance':                'finance',
  'CRM & Documents':        'crm',
  'Rapports & Analytics':   'reports',
  'Import / Export':        'import-export',
  'Gestion de Projets':     'project-mgmt',
  'Paramètres':             'settings',
  // Page-level labels (admission team old seed)
  'Pipeline Admissions':    'admissions',
  'Inscriptions':           'admissions',
  'Entretiens':             'admissions',
  'QCM & Tests':            'admissions',
  // Page-level labels (career team old seed)
  'Career Center':          'career',
  'Alumni':                 'career',
  'Achievements':           'career',
  // Page-level labels (campus team old seed)
  'Événements':             'campus',
  'Salles':                 'campus',
  'Bâtiments':              'campus',
  'Inventaire':             'campus',
  // Page-level labels (finance team old seed)
  'Paiements':              'finance',
  'Échéancier':             'finance',
  'Import Données':         'finance',
};

// Seed default teams — inserts if empty, backfills/migrates modules on existing defaults
teamSchema.statics.seedDefaults = async function() {
  const defaults = [
    {
      slug: 'pedagogy',
      label: 'Pédagogie',
      description: 'Étudiants, notes, assiduité, modules, promotions, planning, TIG, conseils',
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      modules: ['pedagogy'],
      rights: ['documents', 'reports'],
      isDefault: true,
      order: 0,
    },
    {
      slug: 'career',
      label: 'Career Center',
      description: "Offres d'emploi, alumni, stages, achievements",
      color: 'text-purple-600',
      bg: 'bg-purple-50',
      modules: ['career'],
      rights: ['crm'],
      isDefault: true,
      order: 1,
    },
    {
      slug: 'campus',
      label: 'Vie Campus',
      description: 'Événements, salles, bâtiments, inventaire',
      color: 'text-green-600',
      bg: 'bg-green-50',
      modules: ['campus'],
      rights: [],
      isDefault: true,
      order: 2,
    },
    {
      slug: 'admission',
      label: 'Admissions',
      description: 'Pipeline admissions, inscriptions, entretiens, tests QCM',
      color: 'text-orange-600',
      bg: 'bg-orange-50',
      modules: ['admissions'],
      rights: ['crm', 'documents'],
      isDefault: true,
      order: 3,
    },
    {
      slug: 'finance',
      label: 'Finance',
      description: 'Paiements, échéanciers, import financier',
      color: 'text-red-600',
      bg: 'bg-red-50',
      modules: ['finance'],
      rights: ['import_export', 'reports'],
      isDefault: true,
      order: 4,
    },
  ];

  const count = await this.countDocuments();

  if (count === 0) {
    await this.insertMany(defaults);
    console.log('[Team] Seeded 5 default teams');
    return;
  }

  // Migrate label-based modules to ID-based + backfill empty modules
  let updated = 0;
  for (const def of defaults) {
    const team = await this.findOne({ slug: def.slug });
    if (!team) continue;

    // Migrate any label-based module strings to IDs, deduplicate
    const migratedModules = [...new Set((team.modules || []).map(m => MODULE_LABEL_TO_ID[m] || m))];
    const needsMigration = JSON.stringify(migratedModules) !== JSON.stringify(team.modules || []);
    const needsBackfill = (team.modules || []).length === 0;

    if (needsMigration || needsBackfill) {
      await this.updateOne(
        { slug: def.slug },
        { $set: { modules: needsBackfill ? def.modules : migratedModules } }
      );
      updated++;
    }
  }
  if (updated > 0) {
    console.log(`[Team] Migrated/backfilled modules on ${updated} default team(s)`);
  }
};

const Team = mongoose.model('Team', teamSchema);

export default Team;
