import mongoose from 'mongoose';

const appSettingsSchema = new mongoose.Schema({
  // Singleton pattern - always use key 'default'
  key: {
    type: String,
    default: 'default',
    unique: true,
  },

  // Admission workflow configuration
  admission: {
    // Quiz d'anglais pour le parcours candidat
    englishQuizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
    },

    // Quiz techniques par programme
    technicalQuizzes: [{
      program: String, // 'coding-fullstack', 'cybersecurity', etc.
      quizId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Quiz',
      },
    }],

    // Email templates
    submissionEmailTemplateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MessageTemplate',
    },

    // Pipeline email templates (par étape du Kanban)
    pipelineEmailTemplates: {
      type: Map,
      of: mongoose.Schema.Types.ObjectId,
      default: {},
    },

    // Resend email configuration for admission emails
    resendFromEmail: {
      type: String,
      default: '',
    },
  },

  // Documents requis pour l'admission
  requiredDocuments: [{
    type: String,
    enum: ['id_card', 'birth_certificate', 'photo', 'diploma', 'transcript', 'motivation_letter', 'cv'],
  }],

  // Autres paramètres
  general: {
    schoolName: {
      type: String,
      default: 'AEIG',
    },
    academicYear: String,
    contactEmail: String,
  },

  // Configuration TIG (Travaux d'Intérêt Général)
  tigTypes: [{
    id: {
      type: String,
      required: true,
    },
    label: {
      type: String,
      required: true,
    },
    description: String,
    defaultHours: {
      type: Number,
      default: 2,
    },
    active: {
      type: Boolean,
      default: true,
    },
  }],

  // Configuration des bâtiments et étages
  buildings: [{
    id: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    code: {
      type: String, // Code court ex: "BAT-A", "MAIN"
    },
    address: String,
    description: String,
    floors: [{
      id: {
        type: String,
        required: true,
      },
      name: {
        type: String,
        required: true,
      }, // ex: "RDC", "1er étage", "Sous-sol"
      level: {
        type: Number,
        default: 0,
      }, // -1 pour sous-sol, 0 pour RDC, 1+
      order: {
        type: Number,
        default: 0,
      },
    }],
    active: {
      type: Boolean,
      default: true,
    },
  }],

  // Configuration Conseils
  councils: {
    // Membres par défaut du conseil de classe
    defaultClassCouncilRoles: [{
      role: {
        type: String,
        enum: ['president', 'secretary', 'pedagogue', 'teacher', 'daf', 'director', 'observer'],
      },
      mandatory: {
        type: Boolean,
        default: false,
      },
    }],
    // Membres par défaut du conseil de discipline
    defaultDisciplinaryCommission: [{
      role: {
        type: String,
        enum: ['president', 'member', 'secretary'],
      },
      mandatory: {
        type: Boolean,
        default: false,
      },
    }],
    // Délai d'appel en jours
    appealDeadlineDays: {
      type: Number,
      default: 15,
    },
  },

}, {
  timestamps: true,
});

const AppSettings = mongoose.model('AppSettings', appSettingsSchema);

export default AppSettings;
