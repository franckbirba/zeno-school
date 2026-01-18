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

}, {
  timestamps: true,
});

const AppSettings = mongoose.model('AppSettings', appSettingsSchema);

export default AppSettings;
