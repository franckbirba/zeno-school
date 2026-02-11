/**
 * Migration Manager - Copie les données de localStorage vers MongoDB
 * Sans supprimer les données localStorage (pour rollback si besoin)
 */

import { getApiUrl } from '../config/api';
import apiService from '../services/apiService';

const API_URL = getApiUrl();

export const migrationManager = {
  /**
   * Migration complète de toutes les données
   */
  async migrateAll() {
    const results = {
      candidates: { success: 0, errors: 0, details: [] },
      users: { success: 0, errors: 0, details: [] },
      forms: { success: 0, errors: 0, details: [] },
      integrations: { success: 0, errors: 0, details: [] },
    };

    // 1. Migrer les candidats
    try {
      const candidatesResult = await this.migrateCandidates();
      results.candidates = candidatesResult;
    } catch (error) {
      console.error('❌ Erreur migration candidats:', error);
      results.candidates.errors++;
      results.candidates.details.push({ error: error.message });
    }

    // 2. Migrer les utilisateurs (staff/admin)
    try {
      const usersResult = await this.migrateUsers();
      results.users = usersResult;
    } catch (error) {
      console.error('❌ Erreur migration utilisateurs:', error);
      results.users.errors++;
      results.users.details.push({ error: error.message });
    }

    // 3. Migrer les formulaires
    try {
      const formsResult = await this.migrateForms();
      results.forms = formsResult;
    } catch (error) {
      console.error('❌ Erreur migration formulaires:', error);
      results.forms.errors++;
      results.forms.details.push({ error: error.message });
    }

    // 4. Migrer les intégrations
    try {
      const integrationsResult = await this.migrateIntegrations();
      results.integrations = integrationsResult;
    } catch (error) {
      console.error('❌ Erreur migration intégrations:', error);
      results.integrations.errors++;
      results.integrations.details.push({ error: error.message });
    }

    return results;
  },

  /**
   * Migrer les candidats depuis auth-storage
   */
  async migrateCandidates() {
    const result = { success: 0, errors: 0, details: [] };

    try {
      const authStorage = localStorage.getItem('auth-storage');
      if (!authStorage) {
        return result;
      }

      const authData = JSON.parse(authStorage);
      const candidates = authData.state?.candidates || [];

      for (const candidate of candidates) {
        try {
          // Vérifier si le candidat existe déjà
          const checkResponse = await fetch(`${API_URL}/candidates?email=${encodeURIComponent(candidate.email)}`);
          const existing = await checkResponse.json();

          if (existing.length > 0) {
            result.details.push({ email: candidate.email, status: 'skipped', reason: 'already exists' });
            continue;
          }

          // Créer le candidat dans MongoDB
          const response = await fetch(`${API_URL}/candidates`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              firstName: candidate.firstName,
              lastName: candidate.lastName,
              email: candidate.email,
              phone: candidate.phone,
              password: candidate.password, // Déjà hashé dans localStorage
              invitationToken: candidate.invitationToken,
              role: candidate.role || 'candidate',
              status: candidate.status || 'pending',
              stage: candidate.stage || 'preregistered',
              completedSteps: candidate.completedSteps || {
                registration: true,
                form: false,
                test: false,
                submission: false,
              },
              formResponses: candidate.formResponses || [],
              quizResults: candidate.quizResults || [],
              createdAt: candidate.createdAt,
            }),
          });

          if (response.ok) {
            result.success++;
            result.details.push({ email: candidate.email, status: 'success' });
          } else {
            const error = await response.json();
            result.errors++;
            result.details.push({ email: candidate.email, status: 'error', error: error.error });
            console.error(`❌ Erreur candidat ${candidate.email}:`, error);
          }
        } catch (error) {
          result.errors++;
          result.details.push({ email: candidate.email, status: 'error', error: error.message });
          console.error(`❌ Erreur candidat ${candidate.email}:`, error);
        }
      }
    } catch (error) {
      console.error('❌ Erreur lecture auth-storage:', error);
      throw error;
    }

    return result;
  },

  /**
   * Migrer les utilisateurs système depuis auth-storage
   */
  async migrateUsers() {
    const result = { success: 0, errors: 0, details: [] };

    try {
      const authStorage = localStorage.getItem('auth-storage');
      if (!authStorage) {
        return result;
      }

      const authData = JSON.parse(authStorage);
      // Les utilisateurs admin/staff sont généralement stockés différemment
      // Pour l'instant, on peut juste logger
    } catch (error) {
      console.error('❌ Erreur lecture users:', error);
      throw error;
    }

    return result;
  },

  /**
   * Migrer les formulaires depuis forms-storage
   */
  async migrateForms() {
    const result = { success: 0, errors: 0, details: [] };

    try {
      const formsStorage = localStorage.getItem('forms-storage');
      if (!formsStorage) {
        return result;
      }

      const formsData = JSON.parse(formsStorage);
      const forms = formsData.state?.forms || [];

      for (const form of forms) {
        try {
          // Créer le formulaire dans MongoDB
          const response = await fetch(`${API_URL}/forms`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              surveyId: form.surveyId,
              moodleQuizId: form.moodleQuizId,
              title: form.title,
              description: form.description,
              context: form.context,
              targetRole: form.targetRole,
              active: form.active,
              order: form.order,
              required: form.required,
              deadline: form.deadline,
              stats: form.stats || { totalResponses: 0, completionRate: 0, averageTime: 0 },
            }),
          });

          if (response.ok) {
            result.success++;
            result.details.push({ title: form.title, status: 'success' });
          } else {
            const error = await response.json();
            result.errors++;
            result.details.push({ title: form.title, status: 'error', error: error.error });
            console.error(`❌ Erreur formulaire "${form.title}":`, error);
          }
        } catch (error) {
          result.errors++;
          result.details.push({ title: form.title, status: 'error', error: error.message });
          console.error(`❌ Erreur formulaire "${form.title}":`, error);
        }
      }

      // Migrer les réponses aux formulaires
      const responses = formsData.state?.responses || {};
      for (const [userId, userResponses] of Object.entries(responses)) {
        for (const [formId, responseData] of Object.entries(userResponses)) {
          try {
            // Créer la réponse dans MongoDB
            const response = await fetch(`${API_URL}/form-responses`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                formId,
                surveyId: responseData.surveyId || '',
                userId,
                userType: responseData.userType || 'candidate',
                userEmail: responseData.userEmail || '',
                userName: responseData.userName || '',
                responseId: responseData.responseId || '',
                data: responseData.data || responseData,
                completedAt: responseData.completedAt || new Date().toISOString(),
                timeSpent: responseData.timeSpent || 0,
              }),
            });

            if (response.ok) {
            } else {
              console.error(`❌ Erreur réponse ${userId}-${formId}`);
            }
          } catch (error) {
            console.error(`❌ Erreur réponse ${userId}-${formId}:`, error);
          }
        }
      }
    } catch (error) {
      console.error('❌ Erreur lecture forms-storage:', error);
      throw error;
    }

    return result;
  },

  /**
   * Migrer les configurations d'intégration
   */
  async migrateIntegrations() {
    const result = { success: 0, errors: 0, details: [] };

    try {
      const integrationsStorage = localStorage.getItem('integrations-storage');
      if (!integrationsStorage) {
        return result;
      }

      const integrationsData = JSON.parse(integrationsStorage);
      const state = integrationsData.state || {};

      // Moodle
      if (state.moodle && state.moodle.configured) {
        try {
          const response = await fetch(`${API_URL}/integrations`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              key: 'moodle',
              name: 'Moodle',
              description: 'Learning Management System',
              configured: true,
              active: state.moodle.active !== false,
              config: {
                baseUrl: state.moodle.baseUrl,
                adminToken: state.moodle.adminToken,
                userId: state.moodle.userId,
                courseId: state.moodle.courseId,
              },
            }),
          });

          if (response.ok) {
            result.success++;
            result.details.push({ key: 'moodle', status: 'success' });
          } else {
            const error = await response.json();
            result.errors++;
            result.details.push({ key: 'moodle', status: 'error', error: error.error });
            console.error('❌ Erreur Moodle:', error);
          }
        } catch (error) {
          result.errors++;
          result.details.push({ key: 'moodle', status: 'error', error: error.message });
          console.error('❌ Erreur Moodle:', error);
        }
      }

      // Formbricks
      if (state.formbricks && state.formbricks.configured) {
        try {
          const response = await fetch(`${API_URL}/integrations`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              key: 'formbricks',
              name: 'Formbricks',
              description: 'Form and Survey Platform',
              configured: true,
              active: state.formbricks.active !== false,
              config: {
                baseUrl: state.formbricks.baseUrl,
                environmentId: state.formbricks.environmentId,
                apiKey: state.formbricks.apiKey,
              },
            }),
          });

          if (response.ok) {
            result.success++;
            result.details.push({ key: 'formbricks', status: 'success' });
          } else {
            const error = await response.json();
            result.errors++;
            result.details.push({ key: 'formbricks', status: 'error', error: error.error });
            console.error('❌ Erreur Formbricks:', error);
          }
        } catch (error) {
          result.errors++;
          result.details.push({ key: 'formbricks', status: 'error', error: error.message });
          console.error('❌ Erreur Formbricks:', error);
        }
      }

      // DocuSeal, Odoo, etc. si configurés
      for (const [key, integration] of Object.entries(state)) {
        if (!['moodle', 'formbricks'].includes(key) && integration && integration.configured) {
          try {
            const response = await fetch(`${API_URL}/integrations`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                key,
                name: key.charAt(0).toUpperCase() + key.slice(1),
                configured: true,
                active: integration.active !== false,
                config: integration,
              }),
            });

            if (response.ok) {
              result.success++;
              result.details.push({ key, status: 'success' });
            } else {
              console.error(`❌ Erreur ${key}`);
            }
          } catch (error) {
            console.error(`❌ Erreur ${key}:`, error);
          }
        }
      }
    } catch (error) {
      console.error('❌ Erreur lecture integrations-storage:', error);
      throw error;
    }

    return result;
  },

  /**
   * Vérifier l'état de la migration
   */
  async checkMigrationStatus() {
    try {
      const status = {
        localStorage: {
          candidates: 0,
          forms: 0,
          integrations: 0,
        },
        mongodb: {
          candidates: 0,
          forms: 0,
          integrations: 0,
        },
      };

      // Compter dans localStorage
      const authStorage = localStorage.getItem('auth-storage');
      if (authStorage) {
        const authData = JSON.parse(authStorage);
        status.localStorage.candidates = authData.state?.candidates?.length || 0;
      }

      const formsStorage = localStorage.getItem('forms-storage');
      if (formsStorage) {
        const formsData = JSON.parse(formsStorage);
        status.localStorage.forms = formsData.state?.forms?.length || 0;
      }

      const integrationsStorage = localStorage.getItem('integrations-storage');
      if (integrationsStorage) {
        const integrationsData = JSON.parse(integrationsStorage);
        const state = integrationsData.state || {};
        status.localStorage.integrations = Object.keys(state).filter(key => state[key]?.configured).length;
      }

      // Compter dans MongoDB
      try {
        const candidates = await apiService.getCandidates();
        status.mongodb.candidates = candidates.length;
      } catch (error) {
        console.error('Erreur lecture candidates MongoDB:', error);
      }

      try {
        const forms = await fetch(`${API_URL}/forms`).then(r => r.json());
        status.mongodb.forms = forms.length;
      } catch (error) {
        console.error('Erreur lecture forms MongoDB:', error);
      }

      try {
        const integrations = await fetch(`${API_URL}/integrations`).then(r => r.json());
        status.mongodb.integrations = integrations.length;
      } catch (error) {
        console.error('Erreur lecture integrations MongoDB:', error);
      }

      return status;
    } catch (error) {
      console.error('Erreur vérification statut:', error);
      throw error;
    }
  },
};
