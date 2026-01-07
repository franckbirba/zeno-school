import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useIntegrationsStore } from './integrationsStore';

/**
 * Store Zustand pour la configuration Moodle
 * Tous les paramètres métiers sont configurables via l'interface Settings
 * NOTE: Les credentials (baseUrl, token) sont maintenant dans integrationsStore
 */
export const useMoodleStore = create(
  persist(
    (set, get) => ({
      // ===== CONFIGURATION API (deprecated - utiliser integrationsStore) =====
      config: {
        baseUrl: '', // Deprecated - lire depuis integrationsStore
        apiUrl: '', // Deprecated - lire depuis integrationsStore
        token: '', // Deprecated - lire depuis integrationsStore
      },

      // ===== CONFIGURATION DES TESTS =====
      testConfig: {
        english: {
          testId: '', // ID du quiz Moodle (à configurer dans Settings)
          passingScore: 70, // Score minimum pour réussir (%)
          duration: 30, // Durée en minutes
          questions: 30, // Nombre de questions
        },
        technical: {
          testId: '', // ID du quiz Moodle
          passingScore: 60, // Score minimum pour réussir (%)
          duration: 60, // Durée en minutes
          questions: 40, // Nombre de questions
        },
      },

      // ===== CONFIGURATION DES RELANCES =====
      reminderConfig: {
        delays: [
          { label: 'Première relance', hours: 24 },
          { label: 'Deuxième relance', hours: 72 },
          { label: 'Dernière relance', hours: 168 }, // 7 jours
        ],
        autoSend: true, // Envoi automatique des relances
      },

      // ===== CONFIGURATION DES EMAILS =====
      emailTemplates: {
        testInvitation: {
          subject: '[Epitech] Votre convocation aux tests d\'admission',
          body: `Bonjour {{firstName}} {{lastName}},

Nous avons le plaisir de vous inviter à passer vos tests d'admission pour Epitech Africa.

Vous devez compléter deux tests :

1. Test d'Anglais (30 minutes, 30 questions)
   Lien : {{englishTestLink}}

2. Test Technique (60 minutes, 40 questions)
   Lien : {{technicalTestLink}}

Ces liens sont valides jusqu'au {{expiresAt}}.

Veuillez compléter ces tests avant la date limite.

Pour toute question, contactez-nous à admissions@epitech.ci

Cordialement,
L'équipe Epitech Africa`,
        },
        testReminder: {
          subject: '[Rappel] Tests d\'admission Epitech en attente',
          body: `Bonjour {{firstName}},

Nous remarquons que vous n'avez pas encore complété vos tests d'admission.

Test(s) en attente : {{pendingTests}}

Veuillez les compléter au plus vite.

Lien(s) :
{{testLinks}}

Cordialement,
L'équipe Epitech Africa`,
        },
        testSuccess: {
          subject: '[Epitech] Félicitations - Tests réussis !',
          body: `Bonjour {{firstName}},

Félicitations ! Vous avez réussi vos tests d'admission avec succès.

Résultats :
- Test d'Anglais : {{englishScore}}%
- Test Technique : {{technicalScore}}%

Prochaine étape : Entretien de motivation

Vous allez recevoir une convocation pour un entretien physique dans les prochains jours.

Cordialement,
L'équipe Epitech Africa`,
        },
        testFailure: {
          subject: '[Epitech] Résultats de vos tests',
          body: `Bonjour {{firstName}},

Merci d'avoir passé les tests d'admission Epitech.

Malheureusement, vos résultats ne nous permettent pas de poursuivre votre candidature pour cette session.

Résultats :
- Test d'Anglais : {{englishScore}}%
- Test Technique : {{technicalScore}}%

Nous vous encourageons à postuler à nouveau lors de la prochaine session.

Cordialement,
L'équipe Epitech Africa`,
        },
        interviewInvitation: {
          subject: '[Epitech] Convocation à l\'entretien de motivation',
          body: `Bonjour {{firstName}},

Suite à vos excellents résultats aux tests d'admission, nous avons le plaisir de vous convoquer à un entretien de motivation.

Date : {{interviewDate}}
Heure : {{interviewTime}}
Lieu : Campus Epitech Africa, Abidjan

Veuillez confirmer votre présence en répondant à ce mail.

Documents à apporter :
- Pièce d'identité
- Dernier bulletin de notes
- CV

Cordialement,
L'équipe Epitech Africa`,
        },
      },

      // ===== ACTIONS =====

      /**
       * Mettre à jour la configuration API Moodle
       */
      updateApiConfig: (config) => {
        set((state) => ({
          config: { ...state.config, ...config },
        }));
      },

      /**
       * Mettre à jour la configuration d'un test
       */
      updateTestConfig: (testType, config) => {
        set((state) => ({
          testConfig: {
            ...state.testConfig,
            [testType]: { ...state.testConfig[testType], ...config },
          },
        }));
      },

      /**
       * Mettre à jour la configuration des relances
       */
      updateReminderConfig: (config) => {
        set((state) => ({
          reminderConfig: { ...state.reminderConfig, ...config },
        }));
      },

      /**
       * Mettre à jour un template d'email
       */
      updateEmailTemplate: (templateName, template) => {
        set((state) => ({
          emailTemplates: {
            ...state.emailTemplates,
            [templateName]: { ...state.emailTemplates[templateName], ...template },
          },
        }));
      },

      /**
       * Obtenir la configuration complète
       */
      getFullConfig: () => {
        const state = get();
        return {
          api: state.config,
          tests: state.testConfig,
          reminders: state.reminderConfig,
          emails: state.emailTemplates,
        };
      },

      /**
       * Obtenir la config API depuis integrationsStore (nouvelle méthode)
       */
      getConfig: () => {
        const integrationsConfig = useIntegrationsStore.getState().moodle;
        return {
          baseUrl: integrationsConfig.baseUrl || '',
          apiUrl: integrationsConfig.apiUrl || '',
          token: integrationsConfig.token || '',
        };
      },

      /**
       * Vérifier si la configuration Moodle est complète
       */
      isConfigured: () => {
        // Lire la config depuis integrationsStore
        const integrationsConfig = useIntegrationsStore.getState().moodle;

        return !!(
          integrationsConfig.token &&
          integrationsConfig.baseUrl
        );

        // Note: testConfig (english/technical testId) est optionnel pour la configuration de base
        // Les composants qui ont besoin de testId spécifique doivent vérifier séparément
      },

      /**
       * Obtenir le statut de configuration
       */
      getConfigStatus: () => {
        const integrationsConfig = useIntegrationsStore.getState().moodle;
        const state = get();
        return {
          hasToken: !!integrationsConfig.token,
          hasEnglishTest: !!state.testConfig.english.testId,
          hasTechnicalTest: !!state.testConfig.technical.testId,
          configured: get().isConfigured(),
        };
      },

      /**
       * Réinitialiser la configuration aux valeurs par défaut
       */
      resetConfig: () => {
        set({
          config: {
            baseUrl: import.meta.env.VITE_MOODLE_URL || 'http://localhost:8080',
            apiUrl: import.meta.env.VITE_MOODLE_API_URL || 'http://localhost:8080/webservice/rest/server.php',
            token: import.meta.env.MOODLE_TOKEN || '',
          },
          testConfig: {
            english: {
              testId: '',
              passingScore: 70,
              duration: 30,
              questions: 30,
            },
            technical: {
              testId: '',
              passingScore: 60,
              duration: 60,
              questions: 40,
            },
          },
          reminderConfig: {
            delays: [
              { label: 'Première relance', hours: 24 },
              { label: 'Deuxième relance', hours: 72 },
              { label: 'Dernière relance', hours: 168 },
            ],
            autoSend: true,
          },
        });
      },
    }),
    {
      name: 'moodle-config-storage', // Clé localStorage
      partialize: (state) => ({
        config: state.config,
        testConfig: state.testConfig,
        reminderConfig: state.reminderConfig,
        emailTemplates: state.emailTemplates,
      }),
    }
  )
);
