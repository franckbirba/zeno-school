import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getApiUrl } from '../config/api';

const API_URL = `${getApiUrl()}/api`;

/**
 * Store pour gérer toutes les configurations d'intégrations
 * Maintenant connecté à MongoDB via l'API
 */
export const useIntegrationsStore = create(
  persist(
    (set, get) => ({
      // ===== STATE =====
      airtable: { baseId: '', apiKey: '', tableId: '', configured: false },
      moodle: { baseUrl: '', apiUrl: '', token: '', courseId: '', configured: false },
      coderbyte: { apiKey: '', organizationId: '', configured: false },
      formbricks: { baseUrl: 'http://localhost:3002', apiKey: '', environmentId: '', surveyIds: { admission: '', satisfaction: '', feedback: '' }, configured: false },
      docuseal: { baseUrl: '', apiKey: '', configured: false },
      mailchimp: { apiKey: '', serverPrefix: '', audienceId: '', configured: false },
      resend: { apiKey: '', configured: false },

      loading: false,
      error: null,
      initialized: false,

      // ===== ACTIONS API =====

      /**
       * Charge toutes les intégrations depuis MongoDB
       */
      loadIntegrationsFromAPI: async () => {
        set({ loading: true, error: null });
        try {
          const response = await fetch(`${API_URL}/integrations`);
          if (!response.ok) throw new Error('Erreur chargement intégrations');

          const integrations = await response.json();
          console.log('[integrationsStore] Loaded from API:', integrations);

          // Transformer le tableau d'intégrations en objet state
          const newState = {};
          integrations.forEach(integration => {
            newState[integration.key] = {
              ...integration.config,
              configured: integration.configured,
              active: integration.active,
            };
          });

          set({
            ...newState,
            loading: false,
            initialized: true
          });
        } catch (error) {
          console.error('[integrationsStore] Error loading:', error);
          set({ error: error.message, loading: false });
        }
      },

      /**
       * Sauvegarde une intégration dans MongoDB
       */
      saveIntegrationToAPI: async (key, config) => {
        try {
          const response = await fetch(`${API_URL}/integrations`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              key,
              name: key.charAt(0).toUpperCase() + key.slice(1),
              configured: true,
              active: true,
              config,
            }),
          });

          if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Erreur sauvegarde intégration');
          }

          return await response.json();
        } catch (error) {
          console.error(`[integrationsStore] Error saving ${key}:`, error);
          throw error;
        }
      },

      // ===== UPDATE ACTIONS =====

      /**
       * Met à jour la configuration Airtable
       */
      updateAirtableConfig: async (config) => {
        console.log('[integrationsStore] updateAirtableConfig called with:', config);

        const newAirtable = {
          ...get().airtable,
          ...config,
          configured: Boolean(
            (config.baseId || get().airtable.baseId) &&
            (config.apiKey || get().airtable.apiKey)
          ),
        };

        // Update local state
        set({ airtable: newAirtable });

        // Save to API
        try {
          await get().saveIntegrationToAPI('airtable', newAirtable);
          console.log('[integrationsStore] Airtable saved to API');
        } catch (error) {
          console.error('[integrationsStore] Failed to save Airtable to API:', error);
        }
      },

      /**
       * Met à jour la configuration Moodle
       */
      updateMoodleConfig: async (config) => {
        const newMoodle = {
          ...get().moodle,
          ...config,
          configured: Boolean(
            (config.baseUrl || get().moodle.baseUrl) &&
            (config.token || get().moodle.token)
          ),
        };

        set({ moodle: newMoodle });

        try {
          await get().saveIntegrationToAPI('moodle', newMoodle);
          console.log('[integrationsStore] Moodle saved to API');
        } catch (error) {
          console.error('[integrationsStore] Failed to save Moodle to API:', error);
        }
      },

      /**
       * Met à jour la configuration Coderbyte
       */
      updateCoderbyteConfig: async (config) => {
        const newCoderbyte = {
          ...get().coderbyte,
          ...config,
          configured: Boolean(
            (config.apiKey || get().coderbyte.apiKey) &&
            (config.organizationId || get().coderbyte.organizationId)
          ),
        };

        set({ coderbyte: newCoderbyte });

        try {
          await get().saveIntegrationToAPI('coderbyte', newCoderbyte);
          console.log('[integrationsStore] Coderbyte saved to API');
        } catch (error) {
          console.error('[integrationsStore] Failed to save Coderbyte to API:', error);
        }
      },

      /**
       * Met à jour la configuration Formbricks
       */
      updateFormbricksConfig: async (config) => {
        const newFormbricks = {
          ...get().formbricks,
          ...config,
          surveyIds: config.surveyIds
            ? { ...get().formbricks.surveyIds, ...config.surveyIds }
            : get().formbricks.surveyIds,
          configured: Boolean(
            (config.baseUrl || get().formbricks.baseUrl) &&
            (config.apiKey || get().formbricks.apiKey) &&
            (config.environmentId || get().formbricks.environmentId)
          ),
        };

        // Store environmentId in localStorage for FormbricksForm component
        if (newFormbricks.environmentId) {
          localStorage.setItem('formbricks_environment_id', newFormbricks.environmentId);
        }
        if (newFormbricks.apiKey) {
          localStorage.setItem('formbricks_api_key', newFormbricks.apiKey);
        }

        set({ formbricks: newFormbricks });

        try {
          await get().saveIntegrationToAPI('formbricks', newFormbricks);
          console.log('[integrationsStore] Formbricks saved to API');
        } catch (error) {
          console.error('[integrationsStore] Failed to save Formbricks to API:', error);
        }
      },

      /**
       * Met à jour la configuration DocuSeal
       */
      updateDocuSealConfig: async (config) => {
        const newDocuSeal = {
          ...get().docuseal,
          ...config,
          configured: Boolean(
            (config.baseUrl || get().docuseal.baseUrl) &&
            (config.apiKey || get().docuseal.apiKey)
          ),
        };

        set({ docuseal: newDocuSeal });

        try {
          await get().saveIntegrationToAPI('docuseal', newDocuSeal);
          console.log('[integrationsStore] DocuSeal saved to API');
        } catch (error) {
          console.error('[integrationsStore] Failed to save DocuSeal to API:', error);
        }
      },

      /**
       * Met à jour la configuration Mailchimp
       */
      updateMailchimpConfig: async (config) => {
        const newMailchimp = {
          ...get().mailchimp,
          ...config,
          configured: Boolean(
            (config.apiKey || get().mailchimp.apiKey) &&
            (config.serverPrefix || get().mailchimp.serverPrefix) &&
            (config.audienceId || get().mailchimp.audienceId)
          ),
        };

        set({ mailchimp: newMailchimp });

        try {
          await get().saveIntegrationToAPI('mailchimp', newMailchimp);
          console.log('[integrationsStore] Mailchimp saved to API');
        } catch (error) {
          console.error('[integrationsStore] Failed to save Mailchimp to API:', error);
        }
      },

      /**
       * Met à jour la configuration Resend (API Key seulement)
       */
      updateResendConfig: async (config) => {
        const newResend = {
          ...get().resend,
          ...config,
          configured: Boolean(config.apiKey || get().resend.apiKey),
        };

        set({ resend: newResend });

        try {
          await get().saveIntegrationToAPI('resend', newResend);
          console.log('[integrationsStore] Resend saved to API');
        } catch (error) {
          console.error('[integrationsStore] Failed to save Resend to API:', error);
        }
      },

      /**
       * Retourne le statut global des intégrations
       */
      getIntegrationsStatus: () => {
        const state = get();
        return {
          airtable: state.airtable.configured,
          moodle: state.moodle.configured,
          coderbyte: state.coderbyte.configured,
          formbricks: state.formbricks.configured,
          docuseal: state.docuseal.configured,
          mailchimp: state.mailchimp.configured,
          resend: state.resend.configured,
          totalConfigured: [
            state.airtable.configured,
            state.moodle.configured,
            state.coderbyte.configured,
            state.formbricks.configured,
            state.docuseal.configured,
            state.mailchimp.configured,
            state.resend.configured,
          ].filter(Boolean).length,
        };
      },

      /**
       * Réinitialise toutes les configurations
       */
      resetAllConfigs: () => {
        set({
          airtable: { baseId: '', apiKey: '', tableId: '', configured: false },
          moodle: { baseUrl: '', apiUrl: '', token: '', courseId: '', configured: false },
          coderbyte: { apiKey: '', organizationId: '', configured: false },
          formbricks: { baseUrl: 'http://localhost:3002', apiKey: '', environmentId: '', surveyIds: { admission: '', satisfaction: '', feedback: '' }, configured: false },
          docuseal: { baseUrl: '', apiKey: '', configured: false },
          mailchimp: { apiKey: '', serverPrefix: '', audienceId: '', configured: false },
        });
      },
    }),
    {
      name: 'integrations-storage',
    }
  )
);

// Auto-charger les intégrations au démarrage de l'app
// Utiliser un flag pour ne charger qu'une seule fois
let autoLoadStarted = false;

export const initializeIntegrationsStore = async () => {
  if (autoLoadStarted) return;
  autoLoadStarted = true;

  const store = useIntegrationsStore.getState();
  if (!store.initialized) {
    console.log('[integrationsStore] Auto-loading from API...');
    await store.loadIntegrationsFromAPI();
  }
};
