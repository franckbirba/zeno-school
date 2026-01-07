import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Store pour gérer toutes les configurations d'intégrations
 * Airtable, Moodle, Coderbyte, Fillout, DocuSeal
 */
export const useIntegrationsStore = create(
  persist(
    (set, get) => ({
      // ===== AIRTABLE =====
      airtable: {
        baseId: '',
        apiKey: '',
        tableId: '', // Table des candidats
        configured: false,
      },

      // ===== MOODLE =====
      moodle: {
        baseUrl: '',
        apiUrl: '',
        token: '',
        courseId: '',
        configured: false,
      },

      // ===== CODERBYTE =====
      coderbyte: {
        apiKey: '',
        organizationId: '',
        configured: false,
      },

      // ===== FILLOUT =====
      fillout: {
        apiKey: '',
        formId: '',
        configured: false,
      },

      // ===== DOCUSEAL =====
      docuseal: {
        baseUrl: '',
        apiKey: '',
        configured: false,
      },

      // ===== ACTIONS =====

      /**
       * Met à jour la configuration Airtable
       */
      updateAirtableConfig: (config) => {
        console.log('[integrationsStore] updateAirtableConfig called with:', config);
        set(state => {
          const newAirtable = {
            ...state.airtable,
            ...config,
            configured: Boolean(
              (config.baseId || state.airtable.baseId) &&
              (config.apiKey || state.airtable.apiKey)
            ),
          };
          console.log('[integrationsStore] New airtable config:', newAirtable);
          return { airtable: newAirtable };
        });

        // Log après la mise à jour
        const updatedState = get();
        console.log('[integrationsStore] State after update:', updatedState.airtable);

        // Vérifier localStorage
        const stored = localStorage.getItem('integrations-storage');
        console.log('[integrationsStore] localStorage content:', stored);
      },

      /**
       * Met à jour la configuration Moodle
       */
      updateMoodleConfig: (config) => {
        set(state => ({
          moodle: {
            ...state.moodle,
            ...config,
            configured: Boolean(
              (config.baseUrl || state.moodle.baseUrl) &&
              (config.token || state.moodle.token)
            ),
          },
        }));
      },

      /**
       * Met à jour la configuration Coderbyte
       */
      updateCoderbyteConfig: (config) => {
        set(state => ({
          coderbyte: {
            ...state.coderbyte,
            ...config,
            configured: Boolean(
              (config.apiKey || state.coderbyte.apiKey) &&
              (config.organizationId || state.coderbyte.organizationId)
            ),
          },
        }));
      },

      /**
       * Met à jour la configuration Fillout
       */
      updateFilloutConfig: (config) => {
        set(state => ({
          fillout: {
            ...state.fillout,
            ...config,
            configured: Boolean(
              (config.apiKey || state.fillout.apiKey) &&
              (config.formId || state.fillout.formId)
            ),
          },
        }));
      },

      /**
       * Met à jour la configuration DocuSeal
       */
      updateDocuSealConfig: (config) => {
        set(state => ({
          docuseal: {
            ...state.docuseal,
            ...config,
            configured: Boolean(
              (config.baseUrl || state.docuseal.baseUrl) &&
              (config.apiKey || state.docuseal.apiKey)
            ),
          },
        }));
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
          fillout: state.fillout.configured,
          docuseal: state.docuseal.configured,
          totalConfigured: [
            state.airtable.configured,
            state.moodle.configured,
            state.coderbyte.configured,
            state.fillout.configured,
            state.docuseal.configured,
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
          fillout: { apiKey: '', formId: '', configured: false },
          docuseal: { baseUrl: '', apiKey: '', configured: false },
        });
      },
    }),
    {
      name: 'integrations-storage',
    }
  )
);
