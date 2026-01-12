import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Store pour gérer les formulaires Formbricks et leurs assignations
 */
export const useFormsStore = create(
  persist(
    (set, get) => ({
      // Liste des formulaires disponibles
      forms: [
        {
          id: 'form_1',
          surveyId: '', // À remplir depuis Formbricks
          moodleQuizId: '', // ID du quiz Moodle (optionnel)
          title: 'Formulaire de préinscription',
          description: 'Formulaire initial pour les candidats',
          context: 'admission', // admission, enrollment, satisfaction, campus_life, feedback, etc.
          targetRole: 'candidate', // candidate, student, alumni, staff
          active: true,
          order: 1,
          required: true,
          createdAt: new Date().toISOString(),
        },
        {
          id: 'form_2',
          surveyId: '',
          title: 'Formulaire d\'inscription',
          description: 'Inscription définitive des étudiants acceptés',
          context: 'enrollment',
          targetRole: 'student',
          active: false,
          order: 1,
          required: true,
          createdAt: new Date().toISOString(),
        },
        {
          id: 'form_3',
          surveyId: '',
          title: 'Sondage de satisfaction',
          description: 'Satisfaction des étudiants - mi-semestre',
          context: 'satisfaction',
          targetRole: 'student',
          active: false,
          order: 2,
          required: false,
          createdAt: new Date().toISOString(),
        },
        {
          id: 'form_4',
          surveyId: '',
          title: 'Feedback vie du campus',
          description: 'Retour d\'expérience sur la vie étudiante',
          context: 'campus_life',
          targetRole: 'student',
          active: false,
          order: 3,
          required: false,
          createdAt: new Date().toISOString(),
        },
      ],

      // Historique des réponses par utilisateur
      responses: {},

      /**
       * Obtenir tous les formulaires
       */
      getForms: () => {
        return get().forms;
      },

      /**
       * Obtenir les formulaires pour un rôle spécifique
       */
      getFormsByRole: (role) => {
        return get().forms.filter(form => form.targetRole === role && form.active);
      },

      /**
       * Obtenir les formulaires pour un contexte spécifique
       */
      getFormsByContext: (context) => {
        return get().forms.filter(form => form.context === context && form.active);
      },

      /**
       * Obtenir un formulaire par ID
       */
      getFormById: (formId) => {
        return get().forms.find(form => form.id === formId);
      },

      /**
       * Ajouter un nouveau formulaire
       */
      addForm: (formData) => {
        const newForm = {
          id: `form_${Date.now()}`,
          surveyId: formData.surveyId || '',
          moodleQuizId: formData.moodleQuizId || '',
          title: formData.title,
          description: formData.description || '',
          context: formData.context,
          targetRole: formData.targetRole,
          active: formData.active !== undefined ? formData.active : true,
          order: formData.order || 999,
          required: formData.required !== undefined ? formData.required : false,
          createdAt: new Date().toISOString(),
        };

        set(state => ({
          forms: [...state.forms, newForm].sort((a, b) => a.order - b.order),
        }));

        return newForm;
      },

      /**
       * Mettre à jour un formulaire
       */
      updateForm: (formId, updates) => {
        set(state => ({
          forms: state.forms.map(form =>
            form.id === formId
              ? { ...form, ...updates, updatedAt: new Date().toISOString() }
              : form
          ).sort((a, b) => a.order - b.order),
        }));
      },

      /**
       * Supprimer un formulaire
       */
      deleteForm: (formId) => {
        set(state => ({
          forms: state.forms.filter(form => form.id !== formId),
        }));
      },

      /**
       * Activer/Désactiver un formulaire
       */
      toggleFormActive: (formId) => {
        set(state => ({
          forms: state.forms.map(form =>
            form.id === formId
              ? { ...form, active: !form.active }
              : form
          ),
        }));
      },

      /**
       * Enregistrer une réponse de formulaire
       */
      saveResponse: (userId, formId, responseData) => {
        set(state => ({
          responses: {
            ...state.responses,
            [userId]: {
              ...(state.responses[userId] || {}),
              [formId]: {
                ...responseData,
                completedAt: new Date().toISOString(),
              },
            },
          },
        }));
      },

      /**
       * Vérifier si un utilisateur a complété un formulaire
       */
      hasCompletedForm: (userId, formId) => {
        const responses = get().responses;
        return Boolean(responses[userId]?.[formId]);
      },

      /**
       * Obtenir les réponses d'un utilisateur
       */
      getUserResponses: (userId) => {
        return get().responses[userId] || {};
      },

      /**
       * Obtenir les formulaires non complétés pour un utilisateur
       */
      getPendingForms: (userId, role) => {
        const forms = get().getFormsByRole(role);
        const userResponses = get().getUserResponses(userId);

        return forms.filter(form => !userResponses[form.id]);
      },

      /**
       * Obtenir les formulaires complétés pour un utilisateur
       */
      getCompletedForms: (userId, role) => {
        const forms = get().getFormsByRole(role);
        const userResponses = get().getUserResponses(userId);

        return forms.filter(form => userResponses[form.id]);
      },

      /**
       * Calculer le taux de complétion pour un utilisateur
       */
      getCompletionRate: (userId, role) => {
        const forms = get().getFormsByRole(role);
        if (forms.length === 0) return 100;

        const completedCount = get().getCompletedForms(userId, role).length;
        return Math.round((completedCount / forms.length) * 100);
      },

      /**
       * Réinitialiser tous les formulaires
       */
      resetForms: () => {
        set({
          forms: [],
          responses: {},
        });
      },
    }),
    {
      name: 'forms-storage',
    }
  )
);
