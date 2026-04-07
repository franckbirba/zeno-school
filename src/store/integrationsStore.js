import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiService } from '../services/apiService';

/**
 * Store pour gérer toutes les configurations d'intégrations
 * Maintenant connecté à MongoDB via l'API
 */
export const useIntegrationsStore = create(
  persist(
    (set, get) => ({
      // ===== STATE =====
      airtable: { baseId: '', apiKey: '', tableId: '', configured: false },
      docuseal: { baseUrl: '', apiKey: '', configured: false },
      mailchimp: { apiKey: '', serverPrefix: '', audienceId: '', configured: false },
      resend: { apiKey: '', configured: false },
      sarbacane: { apiKey: '', accountId: '', webhookSecret: '', configured: false },
      whatsapp: { phoneNumberId: '', businessAccountId: '', accessToken: '', webhookVerifyToken: '', configured: false },
      metricool: { userToken: '', userId: '', configured: false },
      ga4: { measurementId: '', propertyId: '', serviceAccountKey: '', configured: false },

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
          const integrations = await apiService.request('/integrations');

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
          await apiService.request('/integrations', {
            method: 'POST',
            body: JSON.stringify({
              key,
              name: key.charAt(0).toUpperCase() + key.slice(1),
              configured: true,
              active: true,
              config,
            }),
          });
        } catch (error) {
          console.error(`[integrationsStore] Error saving ${key}:`, error);
          throw error;
        }
      },

      // ===== UPDATE ACTIONS =====

      updateAirtableConfig: async (config) => {
        const newAirtable = {
          ...get().airtable,
          ...config,
          configured: Boolean(
            (config.baseId || get().airtable.baseId) &&
            (config.apiKey || get().airtable.apiKey)
          ),
        };

        set({ airtable: newAirtable });

        try {
          await get().saveIntegrationToAPI('airtable', newAirtable);
        } catch (error) {
          console.error('[integrationsStore] Failed to save Airtable to API:', error);
        }
      },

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
        } catch (error) {
          console.error('[integrationsStore] Failed to save DocuSeal to API:', error);
        }
      },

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
        } catch (error) {
          console.error('[integrationsStore] Failed to save Mailchimp to API:', error);
        }
      },

      updateResendConfig: async (config) => {
        const newResend = {
          ...get().resend,
          ...config,
          configured: Boolean(config.apiKey || get().resend.apiKey),
        };

        set({ resend: newResend });

        try {
          await get().saveIntegrationToAPI('resend', newResend);
        } catch (error) {
          console.error('[integrationsStore] Failed to save Resend to API:', error);
        }
      },

      updateWhatsappConfig: async (config) => {
        const newWhatsapp = {
          ...get().whatsapp,
          ...config,
          configured: Boolean(
            (config.phoneNumberId || get().whatsapp.phoneNumberId) &&
            (config.accessToken || get().whatsapp.accessToken)
          ),
        };

        set({ whatsapp: newWhatsapp });

        try {
          await get().saveIntegrationToAPI('whatsapp', newWhatsapp);
        } catch (error) {
          console.error('[integrationsStore] Failed to save WhatsApp to API:', error);
        }
      },

      updateMetricoolConfig: async (config) => {
        const newMetricool = {
          ...get().metricool,
          ...config,
          configured: Boolean(config.userToken || get().metricool.userToken),
        };

        set({ metricool: newMetricool });

        try {
          await get().saveIntegrationToAPI('metricool', newMetricool);
        } catch (error) {
          console.error('[integrationsStore] Failed to save Metricool to API:', error);
        }
      },

      updateGA4Config: async (config) => {
        const newGA4 = {
          ...get().ga4,
          ...config,
          configured: Boolean(
            (config.measurementId || get().ga4.measurementId) &&
            (config.serviceAccountKey || get().ga4.serviceAccountKey)
          ),
        };

        set({ ga4: newGA4 });

        try {
          await get().saveIntegrationToAPI('ga4', newGA4);
        } catch (error) {
          console.error('[integrationsStore] Failed to save GA4 to API:', error);
        }
      },

      updateSarbacaneConfig: async (config) => {
        const newSarbacane = {
          ...get().sarbacane,
          ...config,
          configured: Boolean(config.apiKey || get().sarbacane.apiKey),
        };

        set({ sarbacane: newSarbacane });

        try {
          await get().saveIntegrationToAPI('sarbacane', newSarbacane);
        } catch (error) {
          console.error('[integrationsStore] Failed to save Sarbacane to API:', error);
        }
      },

      getIntegrationsStatus: () => {
        const state = get();
        return {
          airtable: state.airtable.configured,
          docuseal: state.docuseal.configured,
          mailchimp: state.mailchimp.configured,
          resend: state.resend.configured,
          sarbacane: state.sarbacane.configured,
          whatsapp: state.whatsapp.configured,
          metricool: state.metricool.configured,
          ga4: state.ga4.configured,
          totalConfigured: [
            state.airtable.configured,
            state.docuseal.configured,
            state.mailchimp.configured,
            state.resend.configured,
            state.sarbacane.configured,
            state.whatsapp.configured,
            state.metricool.configured,
            state.ga4.configured,
          ].filter(Boolean).length,
        };
      },

      resetAllConfigs: () => {
        set({
          airtable: { baseId: '', apiKey: '', tableId: '', configured: false },
          docuseal: { baseUrl: '', apiKey: '', configured: false },
          mailchimp: { apiKey: '', serverPrefix: '', audienceId: '', configured: false },
          resend: { apiKey: '', configured: false },
          sarbacane: { apiKey: '', accountId: '', webhookSecret: '', configured: false },
          whatsapp: { phoneNumberId: '', businessAccountId: '', accessToken: '', webhookVerifyToken: '', configured: false },
          metricool: { userToken: '', userId: '', configured: false },
          ga4: { measurementId: '', propertyId: '', serviceAccountKey: '', configured: false },
        });
      },
    }),
    {
      name: 'integrations-storage',
    }
  )
);

let autoLoadStarted = false;

export const initializeIntegrationsStore = async () => {
  if (autoLoadStarted) return;
  autoLoadStarted = true;

  const store = useIntegrationsStore.getState();
  if (!store.initialized) {
    await store.loadIntegrationsFromAPI();
  }
};
